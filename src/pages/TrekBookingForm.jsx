import React, { useState, useEffect } from "react";
import {
  FiUser,
  FiPhone,
  FiMail,
  FiCalendar,
  FiMapPin,
  FiUsers,
  FiClock,
  FiPlusCircle,
  FiHeart,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";
import {
  FaVenusMars,
  FaTint,
  FaBed,
  FaIdCard,
} from "react-icons/fa";
import * as Yup from "yup";

// API Import
import { createBooking } from "../api/bookingApi";
import { getTreks } from "../api/trekApi";
import { getTrips } from "../api/tripApi";
import { getStays } from "../api/staysApi";

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

const memberSchema = Yup.object().shape({
  fullName: Yup.string().required("Member name is required"),
  whatsappNumber: Yup.string().matches(/^[0-9]{10}$/, "10 digits required").required("WhatsApp is required"),
});

const bookingValidationSchema = Yup.object().shape({
  bookingType: Yup.string().oneOf(["Trek", "Trip", "Stay"]).required(),
  itemId: Yup.string().required("Please select an item"),
  fullName: Yup.string().required("Full name is required"),
  whatsappNumber: Yup.string().matches(/^[6-9][0-9]{9}$/, "Invalid WhatsApp number").required("WhatsApp is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  departureDate: Yup.date().required("Start Date is required"),
  numberOfPeople: Yup.number().min(1, "At least 1 person").required(),
  gender: Yup.string().required("Gender is required"),
  
  // Conditional fields for Trek/Trip
  pickupPoint: Yup.string().when("bookingType", {
    is: (val) => val === "Trek" || val === "Trip",
    then: () => Yup.string().required("Pickup point is required"),
  }),
  bloodGroup: Yup.string().when("bookingType", {
    is: (val) => val === "Trek" || val === "Trip",
    then: () => Yup.string().required("Blood group is required"),
  }),
  emergencyNumber: Yup.string().when("bookingType", {
    is: (val) => val === "Trek" || val === "Trip",
    then: () => Yup.string().required("Emergency number is required"),
  }),

  // Stay specific fields
  endDate: Yup.date().when("bookingType", {
    is: "Stay",
    then: () => Yup.date().required("End Date is required"),
  }),
});

export default function TrekBookingForm() {
  const [bookingType, setBookingType] = useState("Trek");
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);

  const [formData, setFormData] = useState({
    bookingType: "Trek",
    itemId: "",
    fullName: "",
    whatsappNumber: "",
    email: "",
    dateOfBirth: "",
    gender: "",
    pickupPoint: "",
    bloodGroup: "",
    medicalHistory: "",
    emergencyNumber: "",
    departureDate: "",
    endDate: "",
    numberOfPeople: 1,
    adults: 0,
    children: 0,
    bookingTime: "",
    needCoupleTent: false,
    needPrivateRoom: false,
    // Stay specific fee fields
    basePrice: 0,
    weekendCharges: 0,
    weekdayCharges: 0,
    peakMultiplier: 1,
    discountPercentage: 0,
    gstPercent: 5,
    totalAmount: 0,
    alternativeContact: "", // Added
  });

  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [validationErrors, setValidationErrors] = useState({});
  const [memberErrors, setMemberErrors] = useState({});

  useEffect(() => {
    fetchItems();
  }, [bookingType]);

  const fetchItems = async () => {
    try {
      let data = [];
      if (bookingType === "Trek") {
        const res = await getTreks();
        data = res.data || res.treks || res;
      } else if (bookingType === "Trip") {
        const res = await getTrips();
        data = res.data || res.trips || res;
      } else if (bookingType === "Stay") {
        const res = await getStays();
        data = res.data || res.stays || res;
      }
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching items:", err);
    }
  };

  const handleTypeChange = (type) => {
    setBookingType(type);
    setFormData(prev => ({ 
      ...prev, 
      bookingType: type, 
      itemId: "",
      pickupPoint: "",
      bloodGroup: "",
      emergencyNumber: ""
    }));
    setSelectedItem(null);
  };

  const handleItemSelect = (e) => {
    const id = e.target.value;
    const item = items.find(i => i._id === id);
    setSelectedItem(item);
    setFormData(prev => {
      const newData = { ...prev, itemId: id };
      if (bookingType === "Stay" && item) {
        newData.basePrice = item.feeDetails?.basePrice?.amount || item.price || 0;
        newData.weekendCharges = item.feeDetails?.weekendCharge?.amount || 0;
        newData.weekdayCharges = item.feeDetails?.weekdayCharge?.amount || 0;
        newData.peakMultiplier = item.feeDetails?.peakMultiplier?.value || 1;
        newData.discountPercentage = item.feeDetails?.discount?.value || 0;
        newData.gstPercent = item.feeDetails?.gstPercent?.value || 5;
        newData.adults = item.adults || 0;
        newData.children = item.children || 0;
        newData.numberOfPeople = (item.adults || 0) + (item.children || 0) || 1;
      }
      return newData;
    });
  };

  useEffect(() => {
    if (bookingType === "Stay") {
      const base = Number(formData.basePrice) || 0;
      const discount = (base * (Number(formData.discountPercentage) || 0)) / 100;
      const afterDiscount = base - discount;
      const peak = afterDiscount * (Number(formData.peakMultiplier) || 1);
      const subtotal = peak + (Number(formData.weekendCharges) || 0) + (Number(formData.weekdayCharges) || 0);
      const gst = (subtotal * (Number(formData.gstPercent) || 0)) / 100;
      const total = Math.round(subtotal + gst);
      setFormData(prev => ({ ...prev, totalAmount: total }));
    }
  }, [formData.basePrice, formData.discountPercentage, formData.peakMultiplier, formData.weekendCharges, formData.weekdayCharges, formData.gstPercent, bookingType]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleMemberChange = (index, field, value) => {
    const next = [...members];
    next[index][field] = value;
    setMembers(next);
  };

  const addMember = () => setMembers([...members, { name: "", whatsapp: "" }]);
  const removeMember = (index) => setMembers(members.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setApiError("");
    setSuccessMessage("");
    setValidationErrors({});

    try {
      await bookingValidationSchema.validate(formData, { abortEarly: false });

      const bookingData = {
        bookingType,
        trekId: bookingType === "Trek" ? formData.itemId : undefined,
        tripId: bookingType === "Trip" ? formData.itemId : undefined,
        stayId: bookingType === "Stay" ? formData.itemId : undefined,
        name: formData.fullName.trim(),
        whatsappNumber: formData.whatsappNumber.trim(),
        email: formData.email.trim().toLowerCase(),
        dob: formData.dateOfBirth,
        gender: formData.gender,
        pickupPoint: formData.pickupPoint ? [formData.pickupPoint.trim()] : [],
        bloodGroup: formData.bloodGroup,
        medicalHistory: formData.medicalHistory.trim(),
        emergencyNumber: formData.emergencyNumber.trim(),
        emergencyContactName: formData.fullName,
        emergencyContact: formData.emergencyNumber,
        departureDate: formData.departureDate,
        endDate: formData.endDate || undefined,
        numberOfPeople: parseInt(formData.numberOfPeople),
        adults: parseInt(formData.adults) || 0,
        children: parseInt(formData.children) || 0,
        bookingTime: formData.bookingTime,
        needCoupleTent: formData.needCoupleTent,
        needPrivateRoom: formData.needPrivateRoom,
        additionalMembers: members.filter(m => m.name && m.whatsapp).map(m => ({
          fullName: m.name,
          whatsappNumber: m.whatsapp,
          contactNumber: m.whatsapp,
          email: formData.email,
          dob: formData.dateOfBirth,
          gender: "Other",
          bloodGroup: "N/A"
        })),
        feeDetails: bookingType === "Stay" ? {
          basePrice: formData.basePrice,
          weekendCharges: formData.weekendCharges,
          weekdayCharges: formData.weekdayCharges,
          peakMultiplier: formData.peakMultiplier,
          discountPercentage: formData.discountPercentage,
          gstPercent: formData.gstPercent,
          priceBreakdown: { subtotal: formData.totalAmount }
        } : undefined,
        alternativeContact: formData.alternativeContact.trim(),
        totalAmount: formData.totalAmount
      };

      const res = await createBooking(bookingData);
      setSuccessMessage("Booking created successfully!");
      setBookingId(res.booking?._id || res._id);
      window.scrollTo(0, 0);
    } catch (err) {
      if (err.name === "ValidationError") {
        const errors = {};
        err.inner.forEach(e => errors[e.path] = e.message);
        setValidationErrors(errors);
      } else {
        setApiError(err.message || "Something went wrong");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-gradient-to-r from-green-600 to-emerald-700 px-8 py-10 text-center">
          <h1 className="text-4xl font-black text-white tracking-tight mb-2">Create Manual Booking</h1>
          <p className="text-green-100 font-medium">Register guests for Trek, Trip, or Stay directly from Vatadya Admin</p>
        </div>

        <div className="p-8 md:p-12">
          <div className="flex justify-center gap-4 mb-10">
            {["Trek", "Trip", "Stay"].map((type) => (
              <button
                key={type}
                onClick={() => handleTypeChange(type)}
                className={`px-8 py-3 rounded-2xl font-bold transition-all border-2 ${
                  bookingType === type
                    ? "bg-green-600 border-green-600 text-white shadow-lg shadow-green-200"
                    : "bg-white border-gray-200 text-gray-500 hover:border-green-200 hover:text-green-600"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {successMessage && (
            <div className="mb-8 p-6 bg-green-50 border-2 border-green-500 rounded-2xl text-green-700 font-bold">
              <FiCheckCircle className="inline mr-2" /> {successMessage} (ID: {bookingId})
            </div>
          )}

          {apiError && (
            <div className="mb-8 p-6 bg-red-50 border-2 border-red-500 rounded-2xl text-red-700 font-bold">
              <FiAlertCircle className="inline mr-2" /> {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-10">
            <section className="space-y-4">
              <label className="text-xs font-black text-gray-400 uppercase">Select {bookingType}</label>
              <select
                value={formData.itemId}
                onChange={handleItemSelect}
                className={`w-full p-4 bg-gray-50 border-2 rounded-2xl font-bold ${validationErrors.itemId ? "border-red-500" : "border-gray-100"}`}
              >
                <option value="">-- Choose {bookingType} --</option>
                {items.map(item => <option key={item._id} value={item._id}>{item.title}</option>)}
              </select>
              {validationErrors.itemId && <p className="text-red-500 text-xs font-bold uppercase">{validationErrors.itemId}</p>}
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormGroup label="Full Name" icon={FiUser} field="fullName" formData={formData} onChange={handleChange} error={validationErrors.fullName} />
              <FormGroup label="WhatsApp" icon={FiPhone} field="whatsappNumber" formData={formData} onChange={handleChange} error={validationErrors.whatsappNumber} />
              <FormGroup label="Email" icon={FiMail} field="email" type="email" formData={formData} onChange={handleChange} error={validationErrors.email} />
              <FormGroup label="DOB" icon={FiCalendar} field="dateOfBirth" type="date" formData={formData} onChange={handleChange} />
              
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase mb-2">Gender</label>
                <select value={formData.gender} onChange={e => handleChange("gender", e.target.value)} className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl font-bold">
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {validationErrors.gender && <p className="text-red-500 text-xs font-bold uppercase">{validationErrors.gender}</p>}
              </div>

              {bookingType === "Stay" ? (
                <FormGroup label="Blood Group (Opt)" icon={FaTint} field="bloodGroup" formData={formData} onChange={handleChange} />
              ) : (
                <FormGroup label="Blood Group" icon={FaTint} field="bloodGroup" formData={formData} onChange={handleChange} error={validationErrors.bloodGroup} />
              )}
              <FormGroup label="Alternative Contact" icon={FiPhone} field="alternativeContact" formData={formData} onChange={handleChange} />
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormGroup label={bookingType === "Stay" ? "Check-in" : "Departure"} icon={FiCalendar} field="departureDate" type="date" formData={formData} onChange={handleChange} error={validationErrors.departureDate} />
              {bookingType === "Stay" && <FormGroup label="Check-out" icon={FiCalendar} field="endDate" type="date" formData={formData} onChange={handleChange} error={validationErrors.endDate} />}
              
              {bookingType === "Stay" ? (
                <>
                  <FormGroup label="Adults" icon={FiUsers} field="adults" type="number" formData={formData} onChange={handleChange} />
                  <FormGroup label="Children" icon={FiUsers} field="children" type="number" formData={formData} onChange={handleChange} />
                </>
              ) : (
                <>
                  <FormGroup label="People" icon={FiUsers} field="numberOfPeople" type="number" formData={formData} onChange={handleChange} error={validationErrors.numberOfPeople} />
                  <FormGroup label="Pickup" icon={FiMapPin} field="pickupPoint" formData={formData} onChange={handleChange} error={validationErrors.pickupPoint} />
                </>
              )}
            </section>

            {bookingType === "Stay" && (
              <section className="p-8 bg-green-50 rounded-3xl border-2 border-green-100 space-y-3">
                <h3 className="text-sm font-black text-green-700 uppercase">Stay Pricing</h3>
                <div className="text-2xl font-black text-green-600">Total: ₹{formData.totalAmount}</div>
              </section>
            )}

            <button type="submit" disabled={isLoading} className="w-full py-5 bg-green-600 text-white rounded-2xl font-black text-xl shadow-xl">
              {isLoading ? "Processing..." : "Confirm Booking"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const FormGroup = ({ label, icon: Icon, field, type = "text", formData, onChange, error, ...props }) => (
  <div>
    <label className="block text-xs font-black text-gray-400 uppercase mb-2">{label}</label>
    <div className="relative">
      {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />}
      <input
        type={type}
        value={formData[field]}
        onChange={(e) => onChange(field, e.target.value)}
        className={`w-full ${Icon ? "pl-12" : "px-4"} py-4 bg-gray-50 border-2 rounded-2xl font-bold ${error ? "border-red-500" : "border-gray-100"}`}
        {...props}
      />
    </div>
    {error && <p className="text-red-500 text-[10px] font-black mt-1 uppercase">{error}</p>}
  </div>
);
