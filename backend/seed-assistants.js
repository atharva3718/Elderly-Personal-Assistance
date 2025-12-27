import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import User from "./models/User.js";
import Assistant from "./models/Assistant.js";

const seedAssistants = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/Elderly_Personal_Assistance");
    console.log("✅ Connected to MongoDB");

    // Clear existing assistants 
    await User.deleteMany({ role: "assistant" });
    await Assistant.deleteMany({});
    console.log("🗑️ Cleared existing assistants and profiles");

    // Assistant data
    const assistantsData = [
      {
        name: "Aarav Sharma",
        email: "aarav.sharma@gmail.com",
        phone: "9876543210",
        age: 29,
        rating: 4.6,
        experience: "5 years",
        specialization: "Elder Care & Medical Assistance",
        availability: "Full-time",
        location: "Mumbai, Maharashtra"
      },
      {
        name: "Priya Verma",
        email: "priya.verma@yahoo.com",
        phone: "9988766534",
        age: 32,
        rating: 4.8,
        experience: "7 years",
        specialization: "Personal Care & Companionship",
        availability: "Full-time",
        location: "Delhi, NCR"
      },
      {
        name: "Rahul Mehta",
        email: "rahul.mehta88@gmail.com",
        phone: "9123456789",
        age: 35,
        rating: 4.3,
        experience: "8 years",
        specialization: "Medical Care & Physiotherapy",
        availability: "Part-time",
        location: "Bangalore, Karnataka"
      },
      {
        name: "Sanya Kapoor",
        email: "sanya.kapoor.care@gmail.com",
        phone: "9811122334",
        age: 28,
        rating: 4.7,
        experience: "4 years",
        specialization: "Companion Care & Daily Activities",
        availability: "Full-time",
        location: "Pune, Maharashtra"
      },
      {
        name: "Vikram Rao",
        email: "vikram.rao.health@outlook.com",
        phone: "9900011122",
        age: 41,
        rating: 4.4,
        experience: "12 years",
        specialization: "Senior Care & Emergency Response",
        availability: "Full-time",
        location: "Chennai, Tamil Nadu"
      }
    ];

    // Create assistants (as Users with role "assistant")
    for (const assistantData of assistantsData) {
      // Create user account for assistant
      const user = new User({
        name: assistantData.name,
        email: assistantData.email,
        MobileNumber: assistantData.phone,
        password: "assistant", // Default password
        role: "assistant",
        age: assistantData.age
      });

      const savedUser = await user.save();

      // Create detailed Assistant profile
      const assistantProfile = new Assistant({
        userId: savedUser._id,
        specializations: [assistantData.specialization],
        availability: [assistantData.availability],
        rating: assistantData.rating, // VITAL: Setting the rating here
        reviewCount: Math.floor(Math.random() * 50) + 10,
        hourlyRate: 500,
        bio: `${assistantData.experience} of experience in ${assistantData.specialization}. Based in ${assistantData.location}.`
      });

      await assistantProfile.save();
      console.log(`👨‍⚕️ Created assistant and profile: ${assistantData.name} (${assistantData.email})`);
    }

    console.log("\n🎉 Successfully seeded assistants with profiles!");
    console.log("📊 Summary:");
    console.log(`   - Created ${assistantsData.length} assistant users + profiles`);
    console.log("\n🔑 Default login credentials:");
    console.log("   Password: assistant");
    console.log("\n📧 Assistant emails:");
    assistantsData.forEach((assistant, index) => {
      console.log(`   ${index + 1}. ${assistant.email}`);
    });

  } catch (error) {
    console.error("❌ Error seeding assistants:", error.message);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed");
  }
};

// Run the seeding function
seedAssistants();
