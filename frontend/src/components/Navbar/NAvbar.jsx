import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import LoginModal from "../Auth/login";
import RegisterModal from "../Auth/Register";
import { authAPI } from "../../API/auth.js";
import { notificationAPI } from "../../API/notifications.js";
import { Bell, User, Calendar } from "lucide-react";
import NotificationModal from "../Notifications/NotificationModal";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showGetStarted, setShowGetStarted] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for authenticated user from both sources
    const remembered = JSON.parse(localStorage.getItem("rememberedUser"));
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (remembered && token) {
      setCurrentUser(remembered);
    } else if (user && token) {
      const userData = JSON.parse(user);
      setCurrentUser(userData);
      localStorage.setItem("rememberedUser", JSON.stringify(userData));
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchUserNotifications();
    }
  }, [currentUser]);

  const fetchUserNotifications = async () => {
    try {
      const userNotifications = await notificationAPI.getUserNotifications(5);
      setNotifications(userNotifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setNotifications([]);
    }
  };

  const toggleNav = () => setIsOpen(!isOpen);

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("rememberedUser");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleNotificationClick = async (notification) => {
    try {
      await notificationAPI.markAsRead(notification._id);

      setNotifications((prev) =>
        prev.map(n => n._id === notification._id ? { ...n, read: true } : n)
      );

      // Show modal instead of redirecting immediately
      setSelectedNotification(notification);
      setShowProfileMenu(false); // Close the dropdown

    } catch (error) {
      console.error("Error handling notification click:", error);
    }
  };

  // Get Started / Selection Modal
  const GetStartedSelection = () => {
    if (!showGetStarted) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-sm relative text-center">
          <button
            onClick={() => setShowGetStarted(false)}
            className="absolute top-2 right-3 text-gray-500 hover:text-red-600 text-xl"
          >
            ×
          </button>
          <h2 className="text-2xl font-bold mb-6">Get Started</h2>
          <div className="space-y-4">
            <button
              onClick={() => {
                setShowGetStarted(false);
                setShowLogin(true);
              }}
              className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 transition"
            >
              Already a user? Login
            </button>
            <div className="text-gray-500 text-sm">or</div>
            <button
              onClick={() => {
                setShowGetStarted(false);
                setShowRegister(true);
              }}
              className="w-full bg-white border-2 border-indigo-600 text-indigo-600 font-semibold py-3 px-4 rounded-lg hover:bg-indigo-50 transition"
            >
              New user? Register
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <nav className="bg-gradient-to-r from-indigo-600 via-blue-500 to-teal-400 shadow-md">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="text-white text-2xl font-bold">
              Elderly Personal Assistance
            </div>
            {/* Mobile hamburger button */}
            <button
              className="md:hidden text-white focus:outline-none"
              aria-label="Toggle navigation menu"
              onClick={toggleNav}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Desktop menu */}
            <div className="hidden md:flex space-x-4 items-center">
              {!currentUser && (
                <>
                  <a href="/#Main" className="text-white hover:bg-white hover:text-indigo-600 px-4 py-2 rounded-lg">Home</a>
                  <a href="/#about" className="text-white hover:bg-white hover:text-indigo-600 px-4 py-2 rounded-lg">About</a>
                  <a href="/#Contact" className="text-white hover:bg-white hover:text-indigo-600 px-4 py-2 rounded-lg">Contact</a>
                </>
              )}

              {(!currentUser || currentUser.role !== 'assistant') && (
                <Link to="/services" className="text-white hover:bg-white hover:text-indigo-600 px-4 py-2 rounded-lg">Services</Link>
              )}

              {currentUser && currentUser.role !== 'assistant' && (
                <Link
                  to="/appointment"
                  className="text-white hover:bg-white hover:text-indigo-600 px-4 py-2 rounded-lg"
                >
                  Book Appointment
                </Link>
              )}

              {currentUser && currentUser.role !== 'assistant' && (
                <Link
                  to="/customer-dashboard"
                  className="text-white hover:bg-white hover:text-indigo-600 px-4 py-2 rounded-lg flex items-center space-x-2"
                >
                  <Calendar size={18} />
                  <span>My Appointments</span>
                </Link>
              )}

              {(!currentUser || currentUser.role !== 'assistant') && (
                <Link
                  to="/dashboard/assistant"
                  className="text-white hover:bg-white hover:text-indigo-600 px-4 py-2 rounded-lg"
                >
                  Assistants
                </Link>
              )}

              {currentUser ? (
                <div className="relative">
                  <button
                    onClick={() => setShowProfileMenu((prev) => !prev)}
                    className="flex items-center gap-2 text-white font-semibold"
                  >
                    <User className="h-5 w-5" />
                    {currentUser.name || currentUser.email}
                  </button>

                  {/* Dropdown Menu */}
                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-72 bg-white text-black rounded-lg shadow-xl z-20 border border-gray-100 overflow-hidden">
                      <div className="p-4 border-b bg-gray-50 flex items-center gap-3">
                        <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                          {currentUser.name ? currentUser.name[0].toUpperCase() : <User size={20} />}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{currentUser.name}</p>
                          <p className="text-xs text-gray-500">{currentUser.email}</p>
                        </div>
                      </div>

                      <Link to="/profile" className="block px-4 py-3 hover:bg-gray-50 transition-colors text-gray-700 flex items-center gap-2">
                        <User size={16} />
                        View Profile
                      </Link>

                      {currentUser.role !== 'assistant' && (
                        <>
                          <div className="border-t"></div>
                          <div className="p-2">
                            <div className="flex items-center justify-between px-2 py-1">
                              <span className="font-semibold text-sm">Notifications</span>
                              <div className="flex items-center">
                                <Bell className="h-4 w-4 text-indigo-600" />
                                {notifications.filter(n => !n.read).length > 0 && (
                                  <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1.5">
                                    {notifications.filter(n => !n.read).length}
                                  </span>
                                )}
                              </div>
                            </div>
                            {notifications.length > 0 ? (
                              <div className="max-h-48 overflow-y-auto mt-1">
                                {notifications.slice(0, 5).map((notification) => (
                                  <button
                                    key={notification._id}
                                    onClick={() => handleNotificationClick(notification)}
                                    className={`text-sm text-left w-full px-2 py-2 hover:bg-indigo-50 rounded mb-1 transition-colors ${!notification.read ? 'bg-blue-50 border-l-2 border-blue-500' : ''
                                      }`}
                                  >
                                    <div className="flex items-start justify-between">
                                      <div className="flex-1 min-w-0">
                                        <div className="font-medium text-gray-900 text-xs truncate">{notification.title}</div>
                                        <div className="text-gray-500 text-xs mt-0.5 line-clamp-1">{notification.message}</div>
                                        <div className="text-gray-400 text-[10px] mt-0.5">{new Date(notification.createdAt).toLocaleDateString()}</div>
                                      </div>
                                      {!notification.read && <div className="w-1.5 h-1.5 bg-blue-500 rounded-full ml-1 mt-1 shrink-0"></div>}
                                    </div>
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-gray-500 py-2 text-center">No notifications</p>
                            )}
                          </div>
                        </>
                      )}
                      <div className="border-t"></div>
                      <button onClick={handleLogout} className="block w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 text-sm font-medium transition-colors">Logout</button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowGetStarted(true)}
                  className="bg-white text-indigo-600 font-semibold px-6 py-2 rounded-full shadow hover:bg-indigo-50 transition-colors"
                >
                  Get Started
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {isOpen && (
          <div className="md:hidden px-4 pb-4 space-y-2">
            {!currentUser && (
              <>
                <a href="/#Main" className="block text-white">Home</a>
                <a href="/#about" className="block text-white">About</a>
                <a href="/#Contact" className="block text-white">Contact</a>
              </>
            )}

            {(!currentUser || currentUser.role !== 'assistant') && (
              <Link to="/services" className="block text-white">Services</Link>
            )}

            {currentUser && currentUser.role !== 'assistant' && (
              <Link to="/appointment" className="block text-white">Book Appointment</Link>
            )}

            {currentUser && currentUser.role !== 'assistant' && (
              <Link to="/customer-dashboard" className="block text-white flex items-center space-x-2">
                <Calendar size={18} />
                <span>My Appointments</span>
              </Link>
            )}

            {(!currentUser || currentUser.role !== 'assistant') && (
              <Link to="/dashboard/assistant" className="block text-white">Assistants</Link>
            )}

            {currentUser ? (
              <>
                <div className="border-t border-indigo-400 my-2 pt-2">
                  <Link to="/profile" className="block text-white py-1">View Profile</Link>
                  <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 mt-2 rounded w-full text-left">Logout</button>
                </div>
              </>
            ) : (
              <button
                onClick={() => {
                  toggleNav();
                  setShowGetStarted(true);
                }}
                className="block w-full bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold"
              >
                Get Started
              </button>
            )}
          </div>
        )}

        {/* Modals */}
        <GetStartedSelection />

        <RegisterModal
          isOpen={showRegister}
          onClose={() => {
            setShowRegister(false);
            setShowLogin(true);
          }}
          onRegisterSuccess={(user) => {
            alert("✅ Registration successful! Please login to continue.");
            navigate("/");
            setShowRegister(false);
            setShowLogin(true);
          }}
        />

        <LoginModal
          isOpen={showLogin}
          onClose={() => setShowLogin(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            localStorage.setItem("rememberedUser", JSON.stringify(user));
            setShowLogin(false);

            if (user.role === "assistant") {
              navigate("/assistant-dashboard");
            } else if (user.role === "customer") {
              navigate("/customer-dashboard");
            } else if (user.role === "admin") {
              navigate("/admin");
            }
          }}
        />

        {/* Notification Modal */}
        <NotificationModal
          notification={selectedNotification}
          onClose={() => setSelectedNotification(null)}
        />
      </nav>
    </>
  );
};

export default Navbar;
