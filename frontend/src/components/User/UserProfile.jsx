import React, { useEffect, useState } from 'react';
import Navbar from '../Navbar/NAvbar'; // Assuming path, verify if needed
import { authAPI } from '../../API/auth';
import { User, Mail, Phone, Calendar, Shield } from 'lucide-react';

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                // Try fetching fresh profile from API
                // If API isn't ready, use localStorage as fallback
                try {
                    const profileData = await authAPI.getProfile();
                    setUser(profileData);
                } catch (apiError) {
                    console.warn("API profile fetch failed, using local storage", apiError);
                    const localUser = JSON.parse(localStorage.getItem('user'));
                    if (localUser) {
                        setUser(localUser);
                    }
                }
            } catch (error) {
                console.error("Error loading profile:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center p-8 bg-white rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Profile Not Found</h2>
                        <p className="text-gray-600">Please log in to view your profile.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="container mx-auto px-4 py-8">
                <div className="max-w-3xl mx-auto">
                    {/* Header Section */}
                    <div className="bg-white rounded-t-xl shadow-sm p-8 border-b border-gray-100 flex items-center gap-6">
                        <div className="h-24 w-24 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                            {user.photo ? (
                                <img src={user.photo} alt={user.name} className="h-24 w-24 rounded-full object-cover" />
                            ) : (
                                <User size={48} />
                            )}
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
                            <p className="text-gray-500 capitalize flex items-center gap-2 mt-1">
                                <Shield size={16} />
                                {user.role || 'User'}
                            </p>
                        </div>
                    </div>

                    {/* Details Section */}
                    <div className="bg-white rounded-b-xl shadow-sm p-8 space-y-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-6">Personal Information</h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                                    <Mail size={16} />
                                    Email Address
                                </label>
                                <p className="text-lg text-gray-900 border-b border-gray-100 pb-2">{user.email}</p>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                                    <Phone size={16} />
                                    Phone Number
                                </label>
                                <p className="text-lg text-gray-900 border-b border-gray-100 pb-2">
                                    {user.phone || user.MobileNumber || 'Not provided'}
                                </p>
                            </div>

                            {user.createdAt && (
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                                        <Calendar size={16} />
                                        Account Created
                                    </label>
                                    <p className="text-lg text-gray-900 border-b border-gray-100 pb-2">
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
