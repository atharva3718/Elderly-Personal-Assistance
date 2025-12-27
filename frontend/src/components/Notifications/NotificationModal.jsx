import React from 'react';
import { X, Calendar, User, Clock, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const NotificationModal = ({ notification, onClose }) => {
    const navigate = useNavigate();

    if (!notification) return null;

    const handleAction = () => {
        onClose();
        if (notification.type === 'appointment_assigned' || notification.type === 'appointment_confirmed') {
            navigate('/customer-dashboard');
        } else if (notification.link) {
            navigate(notification.link);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative animate-fade-in-up">

                {/* Header */}
                <div className="bg-indigo-600 p-6 flex justify-between items-start">
                    <div className="text-white">
                        <h3 className="text-xl font-bold">{notification.title}</h3>
                        <p className="text-indigo-100 text-sm mt-1 opacity-90">
                            {new Date(notification.createdAt).toLocaleString()}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white hover:text-red-200 transition bg-white/10 p-1 rounded-full hover:bg-white/20"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    <div className="flex items-start gap-4 mb-6">
                        <div className="bg-indigo-50 p-3 rounded-xl text-indigo-600">
                            {/* Icon based on type */}
                            {notification.type === 'appointment_assigned' ? <User size={28} /> :
                                notification.type === 'appointment_confirmed' ? <CheckCircle size={28} /> :
                                    <Calendar size={28} />}
                        </div>
                        <div className="flex-1">
                            <p className="text-gray-700 text-lg leading-relaxed">
                                {notification.message}
                            </p>
                        </div>
                    </div>



                    <button
                        onClick={handleAction}
                        className="w-full bg-indigo-600 text-white font-semibold py-3 px-4 rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
                    >
                        View Details in Dashboard
                    </button>

                    <button
                        onClick={onClose}
                        className="w-full text-gray-500 font-medium py-3 px-4 rounded-xl hover:bg-gray-100 transition mt-2 text-sm"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NotificationModal;
