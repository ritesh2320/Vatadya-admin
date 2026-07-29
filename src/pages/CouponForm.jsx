import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createCoupon, getCouponById, updateCoupon } from "../api/couponApi";
import { getTreks } from "../api/trekApi";
import { getTrips } from "../api/tripApi";
import { getStays } from "../api/staysApi";
import {
  FaTicketAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaChevronRight,
  FaInfoCircle,
  FaPercentage,
  FaUsers,
  FaMountain,
  FaChevronDown,
  FaSearch,
  FaCheck,
  FaPlane,
  FaHotel,
  FaGlobe,
} from "react-icons/fa";
import InputField from "../components/form/InputField";
import Checkbox from "../components/form/Checkbox";

export default function CouponForm() {
  const [formData, setFormData] = useState({
    name: "",
    percentage: "",
    noOfBookings: 1,
    isActive: true,
    couponType: "all",
    applicableTreks: [],
    applicableTrips: [],
    applicableStays: [],
  });

  const [items, setItems] = useState({
    treks: [],
    trips: [],
    stays: [],
  });
  
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  
  // Dropdown state
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  useEffect(() => {
    fetchAllData();
    if (isEditMode) {
      fetchCoupon();
    }
  }, [id, isEditMode]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchAllData = async () => {
    try {
      const [trekRes, tripRes, stayRes] = await Promise.all([
        getTreks(),
        getTrips(),
        getStays(),
      ]);
      
      setItems({
        treks: trekRes?.data?.treks || trekRes?.data || trekRes || [],
        trips: tripRes?.data?.trips || tripRes?.data || tripRes || [],
        stays: stayRes?.data?.stays || stayRes?.data || stayRes || [],
      });
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  const fetchCoupon = async () => {
    try {
      setLoading(true);
      const data = await getCouponById(id);
      setFormData({
        name: data.name || "",
        percentage: data.percentage || "",
        noOfBookings: data.noOfBookings || 1,
        isActive: data.isActive ?? true,
        couponType: data.couponType || "all",
        applicableTreks: data.applicableTreks?.map(t => t._id || t) || [],
        applicableTrips: data.applicableTrips?.map(t => t._id || t) || [],
        applicableStays: data.applicableStays?.map(t => t._id || t) || [],
      });
      setLoading(false);
    } catch (err) {
      console.error("Fetch error:", err);
      setErrorMessage("Failed to load coupon details.");
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      if (isEditMode) {
        await updateCoupon(id, formData);
        alert("Coupon updated successfully!");
      } else {
        await createCoupon(formData);
        alert("Coupon created successfully!");
      }
      navigate("/coupons/manage");
    } catch (err) {
      console.error("Submission error:", err);
      const msg =
        err.response?.data?.message ||
        err.message ||
        "An error occurred while saving coupon.";
      setErrorMessage(msg);
      alert(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleItemToggle = (itemId, type) => {
    const fieldMap = {
      trek: "applicableTreks",
      trip: "applicableTrips",
      stay: "applicableStays",
    };
    const fieldName = fieldMap[type];

    setFormData((prev) => {
      const current = prev[fieldName] || [];
      if (current.includes(itemId)) {
        return {
          ...prev,
          [fieldName]: current.filter((id) => id !== itemId),
        };
      } else {
        return {
          ...prev,
          [fieldName]: [...current, itemId],
        };
      }
    });
  };

  const getFilteredItems = () => {
    let list = [];
    if (formData.couponType === "all") {
      list = [
        ...items.treks.map(i => ({ ...i, type: "trek" })),
        ...items.trips.map(i => ({ ...i, type: "trip" })),
        ...items.stays.map(i => ({ ...i, type: "stay" })),
      ];
    } else if (formData.couponType === "trek") {
      list = items.treks.map(i => ({ ...i, type: "trek" }));
    } else if (formData.couponType === "trip") {
      list = items.trips.map(i => ({ ...i, type: "trip" }));
    } else if (formData.couponType === "stay") {
      list = items.stays.map(i => ({ ...i, type: "stay" }));
    }

    return list.filter((i) =>
      (i.title || i.name || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getSelectedCount = () => {
    if (formData.couponType === "trek") return formData.applicableTreks.length;
    if (formData.couponType === "trip") return formData.applicableTrips.length;
    if (formData.couponType === "stay") return formData.applicableStays.length;
    return formData.applicableTreks.length + formData.applicableTrips.length + formData.applicableStays.length;
  };

  const SectionTitle = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-2 mb-6 border-b pb-2">
      <Icon className="text-indigo-600 text-xl" />
      <h2 className="text-xl font-bold text-gray-800 tracking-tight">
        {title}
      </h2>
    </div>
  );

  const TypeCard = ({ id, label, icon: Icon, active, onClick }) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all gap-2 ${
        active 
          ? "border-indigo-600 bg-indigo-50 text-indigo-700 shadow-md" 
          : "border-gray-100 bg-white text-gray-500 hover:border-indigo-200 hover:bg-gray-50"
      }`}
    >
      <Icon size={24} />
      <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
      {active && <div className="absolute top-2 right-2 text-indigo-600"><FaCheckCircle size={14} /></div>}
    </button>
  );

  return (
    <div className="bg-gray-50 min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
              <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
                <FaTicketAlt />
              </div>
              {isEditMode ? "Update Coupon" : "Create Coupon"}
            </h1>
            <p className="text-gray-500 font-medium mt-1">
              {isEditMode
                ? `Editing coupon ID: ${id}`
                : "Set up a new discount code for bookings"}
            </p>
          </div>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500"
        >
          <div className="bg-white rounded-3xl shadow-xl shadow-indigo-900/5 border border-indigo-50/50 p-8 md:p-10 space-y-10">
            
            {/* Coupon Type Selection */}
            <div>
              <SectionTitle icon={FaGlobe} title="Coupon Category" />
              <p className="text-sm text-gray-500 mb-6">
                What does this coupon apply to? Choose the primary category.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative">
                <TypeCard 
                  id="trek" 
                  label="Treks" 
                  icon={FaMountain} 
                  active={formData.couponType === "trek"}
                  onClick={() => setFormData({ ...formData, couponType: "trek" })}
                />
                <TypeCard 
                  id="trip" 
                  label="Trips" 
                  icon={FaPlane} 
                  active={formData.couponType === "trip"}
                  onClick={() => setFormData({ ...formData, couponType: "trip" })}
                />
                <TypeCard 
                  id="stay" 
                  label="Stays" 
                  icon={FaHotel} 
                  active={formData.couponType === "stay"}
                  onClick={() => setFormData({ ...formData, couponType: "stay" })}
                />
                <TypeCard 
                  id="all" 
                  label="All" 
                  icon={FaGlobe} 
                  active={formData.couponType === "all"}
                  onClick={() => setFormData({ ...formData, couponType: "all" })}
                />
              </div>
            </div>

            {/* Coupon Details */}
            <div>
              <SectionTitle icon={FaInfoCircle} title="Discount Details" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <InputField
                  label="Coupon Code"
                  placeholder="e.g., SUMMER50"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value.toUpperCase() })
                  }
                  required
                />

                <InputField
                  label="Discount %"
                  type="number"
                  placeholder="e.g., 10"
                  value={formData.percentage}
                  onChange={(e) =>
                    setFormData({ ...formData, percentage: e.target.value })
                  }
                  min="0"
                  max="100"
                  required
                />

                <InputField
                  label="Min. Bookings Required"
                  type="number"
                  placeholder="e.g., 1"
                  value={formData.noOfBookings}
                  onChange={(e) =>
                    setFormData({ ...formData, noOfBookings: e.target.value })
                  }
                  min="1"
                  required
                />

                <div className="flex flex-col justify-end pb-2">
                  <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                    <Checkbox
                      id="coupon-active"
                      label="Active & Ready to Use"
                      checked={formData.isActive}
                      onChange={(val) =>
                        setFormData({ ...formData, isActive: val })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Item Linking */}
            <div>
              <SectionTitle icon={FaCheckCircle} title={`Applicable ${formData.couponType === 'all' ? 'Items' : formData.couponType + 's'}`} />
              <p className="text-sm text-gray-500 mb-6">
                Select specific {formData.couponType === 'all' ? 'items' : formData.couponType + 's'} where this coupon can be applied. 
                If none selected, it applies to <strong>ALL</strong> {formData.couponType === 'all' ? 'items' : formData.couponType + 's'}.
              </p>

              <div className="relative max-w-lg" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="w-full flex items-center justify-between px-5 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm hover:border-indigo-300 transition-all text-left group"
                >
                  <span className={`block truncate ${getSelectedCount() === 0 ? "text-gray-400" : "text-gray-900 font-bold"}`}>
                    {getSelectedCount() === 0
                      ? `All ${formData.couponType === 'all' ? 'Items' : formData.couponType + 's'} (Default)`
                      : `${getSelectedCount()} Item${getSelectedCount() > 1 ? "s" : ""} Selected`}
                  </span>
                  <FaChevronDown
                    className={`text-gray-400 group-hover:text-indigo-500 transition-transform duration-300 ${dropdownOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute z-20 w-full mt-3 bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-4 border-b border-gray-50 bg-gray-50/30">
                      <div className="relative">
                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                          placeholder={`Search ${formData.couponType}...`}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="max-h-72 overflow-y-auto custom-scrollbar">
                      {getFilteredItems().length > 0 ? (
                        getFilteredItems().map((item) => {
                          const fieldMap = {
                            trek: "applicableTreks",
                            trip: "applicableTrips",
                            stay: "applicableStays",
                          };
                          const isSelected = formData[fieldMap[item.type]]?.includes(item._id);
                          return (
                            <div
                              key={item._id}
                              onClick={() => handleItemToggle(item._id, item.type)}
                              className={`flex items-center px-5 py-4 cursor-pointer transition-all border-b border-gray-50 last:border-0 hover:bg-indigo-50/50 ${isSelected ? "bg-indigo-50/30" : ""}`}
                            >
                              <div
                                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center mr-4 transition-all ${
                                  isSelected
                                    ? "bg-indigo-600 border-indigo-600 shadow-md shadow-indigo-200"
                                    : "border-gray-200 bg-white"
                                }`}
                              >
                                {isSelected && <FaCheck className="w-3 h-3 text-white" />}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className={`text-sm ${isSelected ? "font-bold text-indigo-900" : "text-gray-700 font-medium"}`}>
                                    {item.title || item.name}
                                  </span>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 font-bold uppercase tracking-tighter">
                                    ({item.type})
                                  </span>
                                </div>
                                <span className="block text-[11px] text-gray-400 mt-1">
                                  {item.location || item.duration || "N/A"}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="px-5 py-10 text-center">
                          <p className="text-gray-400 text-sm italic">No items matching your search</p>
                        </div>
                      )}
                    </div>

                    <div className="p-4 bg-gray-50/80 border-t border-gray-100 flex justify-between items-center">
                      <button
                        type="button"
                        onClick={() => setFormData({ 
                          ...formData, 
                          applicableTreks: [], 
                          applicableTrips: [], 
                          applicableStays: [] 
                        })}
                        className="text-xs font-black text-gray-400 hover:text-red-500 transition-colors px-2 py-1"
                      >
                        CLEAR SELECTION
                      </button>
                      <button
                        type="button"
                        onClick={() => setDropdownOpen(false)}
                        className="text-xs font-black text-white bg-indigo-600 hover:bg-indigo-700 transition-all px-6 py-2 rounded-xl shadow-lg shadow-indigo-100"
                      >
                        DONE
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-8 border-t border-gray-100">
              <button
                type="button"
                onClick={() => navigate("/coupons/manage")}
                className="px-6 py-2 text-gray-400 font-bold hover:text-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`flex items-center gap-3 bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 active:scale-95 ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {loading ? "Saving Changes..." : isEditMode ? "Update Coupon" : "Create Coupon"}
                <FaChevronRight size={14} />
              </button>
            </div>
          </div>
        </form>

        {errorMessage && (
          <div className="mt-8 p-5 bg-red-50 text-red-600 rounded-2xl border border-red-100 font-bold text-sm flex items-center gap-3 animate-pulse">
            <FaTimesCircle size={20} /> {errorMessage}
          </div>
        )}
      </div>
    </div>
  );
}
