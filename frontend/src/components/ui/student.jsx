import React, { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import mitLogo from "../../assets/mit_logo.png";
import axios from "axios";

const Student = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reason, setReason] = useState("Medical");
  const [file, setFile] = useState(null);
  const [submitMsg, setSubmitMsg] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const token = user?.token || localStorage.getItem("token");
        if (!token) throw new Error("No token found, please login again");

        const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.message || "Failed to fetch student data");
        }

        const data = await res.json();
        setStudent({ ...data });
      } catch (err) {
        console.error(err);
        setError(err.message);
        setStudent(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [user]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please upload a document as proof.");
      return;
    }

    if (!student?.studentId) {
      alert("Student ID missing, please re-login");
      return;
    }

    const token = user?.token || localStorage.getItem("token");
    const formData = new FormData();
    formData.append("studentId", student.studentId);
    formData.append("reason", reason);
    formData.append("proof", file);

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/attendance/submit-proof`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSubmitMsg(res.data.message || "Proof submitted successfully!");
      setFile(null);
    } catch (err) {
      console.error(err.response?.data || err.message);
      setSubmitMsg(
        `Error: ${err.response?.data?.message || "Failed to submit proof"}`
      );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="spinner-border animate-spin inline-block w-12 h-12 border-4 rounded-full text-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading student data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center">
            <img src={mitLogo} alt="MIT Logo" className="h-12 mr-3" />
            <div>
              <h1 className="text-xl font-bold text-blue-800">MIT Academy of Engineering</h1>
              <p className="text-xs text-gray-600">An Autonomous Institute affiliated to Savitribai Phule Pune University</p>
            </div>
          </div>
          <div className="flex items-center">
            <span className="mr-4 text-sm text-gray-700">Welcome, {student?.firstName}</span>
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="bg-red-600 text-white py-1 px-4 rounded text-sm hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Tabs Navigation */}
          <div className="border-b">
            <nav className="flex">
              <button
                className={`py-3 px-6 font-medium text-sm ${activeTab === "dashboard" ? "text-blue-800 border-b-2 border-blue-800" : "text-gray-600"}`}
                onClick={() => setActiveTab("dashboard")}
              >
                Dashboard
              </button>
              <button
                className={`py-3 px-6 font-medium text-sm ${activeTab === "attendance" ? "text-blue-800 border-b-2 border-blue-800" : "text-gray-600"}`}
                onClick={() => setActiveTab("attendance")}
              >
                Attendance
              </button>
              <button
                className={`py-3 px-6 font-medium text-sm ${activeTab === "profile" ? "text-blue-800 border-b-2 border-blue-800" : "text-gray-600"}`}
                onClick={() => setActiveTab("profile")}
              >
                Profile
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "dashboard" && (
              <div>
                <h2 className="text-xl font-bold text-blue-800 mb-6">Student Dashboard</h2>
                
                {error && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                    {error}
                  </div>
                )}

                {student && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h3 className="text-lg font-semibold text-blue-800 mb-3">Personal Information</h3>
                      <div className="space-y-2">
                        <p><span className="font-medium text-gray-700">Name:</span> {student.firstName} {student.lastName}</p>
                        <p><span className="font-medium text-gray-700">Student ID:</span> {student.studentId || "N/A"}</p>
                        <p><span className="font-medium text-gray-700">Email:</span> {student.email}</p>
                        <p><span className="font-medium text-gray-700">Department:</span> {student.department || "N/A"}</p>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h3 className="text-lg font-semibold text-blue-800 mb-3">Attendance Summary</h3>
                      <div className="flex items-center">
                        <div className="w-24 h-24 relative">
                          <svg className="w-full h-full" viewBox="0 0 36 36">
                            <path
                              d="M18 2.0845
                                a 15.9155 15.9155 0 0 1 0 31.831
                                a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#eee"
                              strokeWidth="3"
                            />
                            <path
                              d="M18 2.0845
                                a 15.9155 15.9155 0 0 1 0 31.831
                                a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke={student.attendance >= 75 ? "#10B981" : "#EF4444"}
                              strokeWidth="3"
                              strokeDasharray={`${student.attendance}, 100`}
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-lg font-bold">{student.attendance}%</span>
                          </div>
                        </div>
                        <div className="ml-6">
                          {student.attendance >= 75 ? (
                            <p className="text-green-600 font-medium">Good attendance</p>
                          ) : (
                            <div>
                              <p className="text-red-600 font-medium">Low attendance!</p>
                              <button
                                onClick={() => {
                                  setActiveTab("attendance");
                                  setShowForm(true);
                                }}
                                className="mt-2 bg-red-600 text-white py-1 px-3 rounded text-sm hover:bg-red-700"
                              >
                                Submit Explanation
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "attendance" && (
              <div>
                <h2 className="text-xl font-bold text-blue-800 mb-6">Attendance Management</h2>
                
                {student && typeof student.attendance === "number" && student.attendance < 75 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-yellow-800">
                          Your attendance is below 75%
                        </h3>
                        <div className="mt-2 text-sm text-yellow-700">
                          <p>Please provide a reason and upload proof to explain your low attendance.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {(showForm || (student && typeof student.attendance === "number" && student.attendance < 75)) && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Submit Attendance Explanation</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                        <select
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="Medical">Medical</option>
                          <option value="Affidavit">Affidavit</option>
                          <option value="Personal">Personal</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Upload Document Proof</label>
                        <input
                          type="file"
                          onChange={handleFileChange}
                          className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          accept=".pdf,.jpg,.png,.jpeg"
                        />
                        <p className="mt-1 text-xs text-gray-500">Supported formats: PDF, JPG, PNG (Max 5MB)</p>
                      </div>
                      <button
                        type="submit"
                        className="bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                      >
                        Submit Proof
                      </button>
                      {submitMsg && (
                        <div className={`mt-3 p-3 rounded-md text-sm ${submitMsg.includes("Error") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                          {submitMsg}
                        </div>
                      )}
                    </form>
                  </div>
                )}
              </div>
            )}

            {activeTab === "profile" && (
              <div>
                <h2 className="text-xl font-bold text-blue-800 mb-6">Student Profile</h2>
                
                {student && (
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-blue-800 px-6 py-4">
                      <h3 className="text-lg font-semibold text-white">Personal Details</h3>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Full Name</h4>
                          <p className="text-gray-800">{student.firstName} {student.lastName}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Student ID</h4>
                          <p className="text-gray-800">{student.studentId || "N/A"}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Email Address</h4>
                          <p className="text-gray-800">{student.email}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Department</h4>
                          <p className="text-gray-800">{student.department || "N/A"}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Role</h4>
                          <p className="text-gray-800 capitalize">{student.role}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Attendance</h4>
                          <p className="text-gray-800">{student.attendance}%</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Mentor</h4>
                           {student.mentor ? (
                          <p className="text-gray-800">
                          {student.mentor.firstName} {student.mentor.lastName} <br />
                          <span className="text-sm text-gray-600">{student.mentor.email}</span>
                          </p>
                          ) : (
                        <p className="text-gray-800">Not Assigned</p>
                         )}
                        </div>

                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 mt-8">
        <div className="container mx-auto px-4">
          <div className="text-center text-sm">
            <p>© {new Date().getFullYear()} MIT Academy of Engineering, Pune. All Rights Reserved.</p>
            <p className="mt-1">Powered by MasterSoft ERP Solutions</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Student;