import Assistant from "../models/Assistant.js";
import User from "../models/User.js";

export const getPendingAssistants =

  async (req, res) => {
    try {
      // Find all assistants that are not verified
      const pendingAssistants = await Assistant.find({ isVerified: false });

      // Get user details for each pending assistant
      const assistantsWithDetails = await Promise.all(
        pendingAssistants.map(async (assistant) => {
          const user = await User.findById(assistant.userId).select(
            "-password"
          );
          return {
            ...assistant.toObject(),
            user: user.toObject(),
          };
        })
      );

      res.json(assistantsWithDetails);
    } catch (err) {
      console.error("Error fetching pending assistants:", err.message);
      res.status(500).send("Server error");
    }
  };



export const verifyAssistant = async (req, res) => {
  try {
    const assistant = await Assistant.findById(req.params.id);

    if (!assistant) {
      return res.status(404).json({ message: 'Assistant not found' });
    }

    assistant.isVerified = true;
    assistant.backgroundCheckDate = new Date();
    await assistant.save();

    // Send email notification to assistant (would implement with email service)

    res.json({ message: 'Assistant verified successfully', assistant });
  } catch (err) {
    console.error('Error verifying assistant:', err.message);
    res.status(500).send('Server error');
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    // Import Appointment model (add at top of file if not already imported)
    const Appointment = (await import("../models/Appointment.js")).default;

    // Count total users
    const totalUsers = await User.countDocuments();

    // Count assistants (users with role='assistant')
    const totalAssistants = await User.countDocuments({ role: 'assistant' });

    // Get unique services from appointments
    const services = await Appointment.distinct('service');
    const totalServices = services.length;

    // Count today's bookings
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaysBookings = await Appointment.countDocuments({
      dateBooked: {
        $gte: today,
        $lt: tomorrow
      }
    });

    res.json({
      totalUsers,
      totalAssistants,
      totalServices,
      todaysBookings
    });
  } catch (err) {
    console.error('Error fetching dashboard stats:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getRecentActivities = async (req, res) => {
  try {
    const Appointment = (await import("../models/Appointment.js")).default;

    const activities = [];

    // Get recent user registrations (last 10)
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name email role createdAt');

    recentUsers.forEach(user => {
      activities.push({
        type: user.role === 'assistant' ? 'assistant_registered' : 'user_registered',
        message: `New ${user.role} registered: ${user.name}`,
        time: user.createdAt,
        priority: 'info',
        icon: 'user'
      });
    });

    // Get recent appointments (last 10)
    const recentAppointments = await Appointment.find()
      .sort({ dateBooked: -1 })
      .limit(10)
      .populate('customer', 'name')
      .select('service customer dateBooked assistant status');

    recentAppointments.forEach(apt => {
      activities.push({
        type: 'appointment_booked',
        message: `${apt.customer?.name || 'Someone'} booked ${apt.service}`,
        time: apt.dateBooked,
        priority: apt.assistant ? 'success' : 'warning',
        icon: 'calendar'
      });
    });

    // Get recent assistant verifications (last 5)
    const recentAssistants = await Assistant.find({ isVerified: true })
      .sort({ backgroundCheckDate: -1 })
      .limit(5)
      .populate('userId', 'name');

    recentAssistants.forEach(asst => {
      if (asst.backgroundCheckDate) {
        activities.push({
          type: 'assistant_verified',
          message: `Assistant verified: ${asst.userId?.name || 'Unknown'}`,
          time: asst.backgroundCheckDate,
          priority: 'success',
          icon: 'check'
        });
      }
    });

    // Sort all activities by time (most recent first) and limit to 6
    activities.sort((a, b) => new Date(b.time) - new Date(a.time));
    const recentActivities = activities.slice(0, 6);

    res.json(recentActivities);
  } catch (err) {
    console.error('Error fetching recent activities:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};
