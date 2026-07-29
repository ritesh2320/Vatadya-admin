import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaMountain,
  FaTicketAlt,
  FaStar,
  FaWallet,
  FaPlus,
  FaArrowRight,
  FaChartLine,
  FaHistory,
  FaArrowUp,
  FaRegBell,
  FaHiking,
  FaImages,
  FaCompass,
  FaCalendarAlt,
  FaUserAlt,
} from "react-icons/fa";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";

// Import all APIs
import { getTreks } from "../api/trekApi";
import { getAllBookings } from "../api/bookingApi";
import { getReviews } from "../api/reviewApi";
import { getAllPayments } from "../api/paymentApi";

export default function Dashboard() {
  const [stats, setStats] = useState({
    treks: 0,
    bookings: 0,
    reviews: 0,
    revenue: 0,
    loading: true,
  });

  const [features, setFeatures] = useState({
    hasPayments: false,
    hasReviews: false,
    hasBookings: false,
  });

  const [recentBookings, setRecentBookings] = useState([]);
  const [bookingTrend, setBookingTrend] = useState([]);
  const [trekDistribution, setTrekDistribution] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Use Promise.allSettled to handle cases where some APIs might not exist or fail
      const results = await Promise.allSettled([
        getTreks(),
        getAllBookings(),
        getReviews(),
        getAllPayments(),
      ]);

      const [treksRes, bookingsRes, reviewsRes, paymentsRes] = results;

      // Process Treks
      const treksData = treksRes.status === "fulfilled" ? (treksRes.value.data || treksRes.value || []) : [];
      
      // Process Bookings
      const bookingsData = bookingsRes.status === "fulfilled" ? (bookingsRes.value.data || bookingsRes.value.bookings || bookingsRes.value || []) : [];
      
      // Process Reviews
      const reviewsData = reviewsRes.status === "fulfilled" ? (reviewsRes.value.data || reviewsRes.value.trekReviews || reviewsRes.value || []) : [];
      
      // Process Payments/Revenue
      const paymentsData = paymentsRes.status === "fulfilled" ? (paymentsRes.value.data || paymentsRes.value.payments || paymentsRes.value || []) : [];
      const totalRevenue = paymentsData.reduce(
        (sum, p) => sum + (p.totalAmount || p.amount || 0),
        0
      );

      setStats({
        treks: treksData.length,
        bookings: bookingsData.length,
        reviews: reviewsData.length,
        revenue: totalRevenue,
        loading: false,
      });

      setFeatures({
        hasPayments: paymentsRes.status === "fulfilled" && paymentsData.length > 0,
        hasReviews: reviewsRes.status === "fulfilled" && reviewsData.length > 0,
        hasBookings: bookingsRes.status === "fulfilled" && bookingsData.length > 0,
      });

      setRecentBookings(bookingsData.slice(0, 5));

      // Mock dynamic data for trends based on real counts if possible, otherwise keep standard mock for visualization
      setBookingTrend([
        { name: "Week 1", val: Math.floor(bookingsData.length * 0.1) || 5 },
        { name: "Week 2", val: Math.floor(bookingsData.length * 0.3) || 12 },
        { name: "Week 3", val: Math.floor(bookingsData.length * 0.2) || 8 },
        { name: "Week 4", val: Math.floor(bookingsData.length * 0.4) || 20 },
      ]);

      // Calculate difficulty distribution from real treks if available
      if (treksData.length > 0) {
          const dist = treksData.reduce((acc, trek) => {
              const diff = trek.difficulty || "Moderate";
              acc[diff] = (acc[diff] || 0) + 1;
              return acc;
          }, {});
          
          const colors = { Easy: "#10b981", Moderate: "#3b82f6", Difficult: "#ef4444", Extreme: "#7c3aed" };
          const distArray = Object.keys(dist).map(key => ({
              name: key,
              value: Math.round((dist[key] / treksData.length) * 100),
              color: colors[key] || "#94a3b8"
          }));
          setTrekDistribution(distArray);
      } else {
          setTrekDistribution([
            { name: "Easy", value: 33, color: "#10b981" },
            { name: "Moderate", value: 34, color: "#3b82f6" },
            { name: "Difficult", value: 33, color: "#ef4444" },
          ]);
      }

    } catch (error) {
      console.error("Dashboard Load Error:", error);
      setStats((prev) => ({ ...prev, loading: false }));
    }
  };

  const statCards = [
    {
      label: "Expeditions",
      value: stats.treks,
      icon: <FaMountain />,
      color: "from-emerald-500 to-teal-700",
      show: true
    },
    {
      label: "Bookings",
      value: stats.bookings,
      icon: <FaTicketAlt />,
      color: "from-blue-500 to-indigo-700",
      show: features.hasBookings || stats.bookings > 0
    },
    {
      label: "Revenue",
      value: `₹${stats.revenue.toLocaleString()}`,
      icon: <FaWallet />,
      color: "from-amber-500 to-orange-700",
      show: features.hasPayments
    },
    {
      label: "Reviews",
      value: `${stats.reviews}`,
      icon: <FaStar />,
      color: "from-rose-500 to-pink-700",
      show: features.hasReviews
    },
  ];

  const quickLinks = [
    { label: "New Trek", path: "/treks/create", icon: <FaPlus />, color: "bg-emerald-50 text-emerald-600" },
    { label: "Bookings", path: "/bookings/manage", icon: <FaTicketAlt />, color: "bg-blue-50 text-blue-600", show: true },
    { label: "Media Gallery", path: "/gallery/manage", icon: <FaImages />, color: "bg-purple-50 text-purple-600" },
    { label: "Reviews", path: "/reviews/manage", icon: <FaStar />, color: "bg-amber-50 text-amber-600", show: features.hasReviews },
    { label: "Payments", path: "/payments/manage", icon: <FaWallet />, color: "bg-rose-50 text-rose-600", show: features.hasPayments },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-[#F8FAFC] pb-20 font-sans"
    >
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        
        {/* --- HEADER --- */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">
              Command <span className="text-blue-600">Center</span>
            </h1>
            <p className="text-slate-500 font-medium mt-1">Welcome back! Here's what's happening today.</p>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <FaCalendarAlt />
            </div>
            <div className="pr-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Today's Date</p>
              <p className="text-sm font-black text-slate-700">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
            </div>
          </div>
        </header>

        {/* --- STAT CARDS --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.filter(c => c.show !== false).map((card, idx) => (
            <motion.div
              key={idx}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/40 relative overflow-hidden group"
            >
              <div className="flex items-center justify-between relative z-10">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.color} text-white flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform`}>
                  {card.icon}
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{card.label}</p>
                  <h3 className="text-3xl font-black text-slate-900">{stats.loading ? "..." : card.value}</h3>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                <span className="text-[10px] font-bold text-emerald-600 uppercase">Live Update</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* --- MAIN CONTENT GRID --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Charts & Quick Links */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Quick Actions */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/30">
              <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-3">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                Quick Actions
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                {quickLinks.filter(l => l.show !== false).map((link, idx) => (
                  <Link
                    key={idx}
                    to={link.path}
                    className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group"
                  >
                    <div className={`w-12 h-12 ${link.color} rounded-xl flex items-center justify-center text-lg shadow-sm group-hover:scale-110 transition-transform`}>
                      {link.icon}
                    </div>
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-wider">{link.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Momentum Chart */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/30">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Expedition Momentum</h3>
                <Link to="/bookings/manage" className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                  View Full Report <FaArrowRight size={10} />
                </Link>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={bookingTrend}>
                    <defs>
                      <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} dy={10} />
                    <Tooltip 
                      contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', fontWeight: 800, fontSize: '12px'}}
                    />
                    <Area type="monotone" dataKey="val" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorVal)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Bookings Table */}
            {features.hasBookings && (
              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/30 overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Recent Activity</h3>
                  <Link to="/bookings/manage" className="px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-100 transition-all">
                    See All
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50/50">
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer</th>
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Expedition</th>
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {recentBookings.map((booking, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/30 transition-colors">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 text-xs font-black uppercase">
                                {booking.name?.charAt(0) || <FaUserAlt />}
                              </div>
                              <div>
                                <p className="text-sm font-black text-slate-800">{booking.name}</p>
                                <p className="text-[10px] font-medium text-slate-400">{booking.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <p className="text-sm font-bold text-slate-700 truncate max-w-[150px]">
                              {booking.trekId?.title || booking.tripId?.title || booking.stayId?.title || "Manual Booking"}
                            </p>
                            <p className="text-[10px] font-medium text-slate-400">{new Date(booking.createdAt).toLocaleDateString()}</p>
                          </td>
                          <td className="px-8 py-5">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                              booking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                            }`}>
                              {booking.status || 'Pending'}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <Link to={`/bookings/manage`} className="text-blue-600 hover:text-blue-800">
                              <FaArrowRight size={14} />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Distribution & Highlights */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Expedition Distribution */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/30 text-center">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8">Expedition Mix</h4>
              <div className="h-56 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={trekDistribution}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {trekDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-3xl font-black text-slate-900">{stats.treks}</p>
                  <p className="text-[9px] font-black text-slate-400 uppercase">Live</p>
                </div>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {trekDistribution.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }}></div>
                    <span className="text-[9px] font-black text-slate-600 uppercase truncate">{d.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats Helper */}
            {/* <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden">
               <div className="absolute -right-10 -bottom-10 opacity-10">
                  <FaCompass size={200} />
               </div>
               <div className="relative z-10">
                 <h4 className="text-sm font-black uppercase tracking-widest mb-6">Engagement Score</h4>
                 <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-[10px] font-bold uppercase mb-2">
                        <span>Fill Rate</span>
                        <span>{Math.min(100, Math.round((stats.bookings / (stats.treks * 20 || 1)) * 100))}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, Math.round((stats.bookings / (stats.treks * 20 || 1)) * 100))}%` }}></div>
                      </div>
                    </div>
                    {features.hasReviews && (
                      <div>
                        <div className="flex justify-between text-[10px] font-bold uppercase mb-2">
                          <span>User Feedback</span>
                          <span>{stats.reviews > 10 ? 'Excellent' : 'Growing'}</span>
                        </div>
                        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85%' }}></div>
                        </div>
                      </div>
                    )}
                 </div>
               </div>
            </div> */}

          </div>

        </div>
      </div>
    </motion.div>
  );
}
