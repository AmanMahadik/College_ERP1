import React, { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth"; 
import { useNavigate } from "react-router-dom";
import mitLogo from "../../assets/mit_logo.png";

const Faculty = () => {
  const { token, logout, user } = useAuth();
  const navigate = useNavigate();
  const [faculty, setFaculty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    if (user?.role === "professor") {
      fetch(`${import.meta.env.VITE_API_URL}/faculty/me?email=${user.email}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          setFaculty(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [user, token]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="spinner-border animate-spin inline-block w-12 h-12 border-4 rounded-full text-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading faculty data...</p>
        </div>
      </div>
    );
  }

  if (!faculty) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <h2 className="text-xl font-bold text-red-600 mb-4">No Faculty Data Found</h2>
          <p className="text-gray-600 mb-4">Please contact administration if this is an error.</p>
          <button
            onClick={logout}
            className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  // Filter low attendance students
  const lowAttendanceStudents = faculty.assignedStudents?.filter(
    (stu) => stu.attendance < 75
  ) || [];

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
            <span className="mr-4 text-sm text-gray-700">Welcome, {faculty.firstName}</span>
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
                className={`py-3 px-6 font-medium text-sm ${activeTab === "students" ? "text-blue-800 border-b-2 border-blue-800" : "text-gray-600"}`}
                onClick={() => setActiveTab("students")}
              >
                Student Management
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
                <h2 className="text-xl font-bold text-blue-800 mb-6">Faculty Dashboard</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h3 className="text-lg font-semibold text-blue-800 mb-2">Assigned Students</h3>
                    <p className="text-3xl font-bold text-blue-600">{faculty.assignedStudents?.length || 0}</p>
                  </div>
                  
                  <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                    <h3 className="text-lg font-semibold text-red-800 mb-2">Low Attendance</h3>
                    <p className="text-3xl font-bold text-red-600">{lowAttendanceStudents.length}</p>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                    <h3 className="text-lg font-semibold text-green-800 mb-2">Average Attendance</h3>
                    <p className="text-3xl font-bold text-green-600">
                      {faculty.assignedStudents?.length 
                        ? Math.round(faculty.assignedStudents.reduce((sum, student) => sum + student.attendance, 0) / faculty.assignedStudents.length) 
                        : 0}%
                    </p>
                  </div>
                </div>
                
                {lowAttendanceStudents.length > 0 ? (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-yellow-800">
                          Attention Required
                        </h3>
                        <div className="mt-2 text-sm text-yellow-700">
                          <p>You have {lowAttendanceStudents.length} student(s) with attendance below 75%.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-green-800">
                          All Good!
                        </h3>
                        <div className="mt-2 text-sm text-green-700">
                          <p>All your assigned students have attendance above 75%.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "students" && (
              <div>
                <h2 className="text-xl font-bold text-blue-800 mb-6">Student Management</h2>
                
                {lowAttendanceStudents.length > 0 ? (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Students with Low Attendance</h3>
                    <div className="grid grid-cols-1 gap-4">
                      {lowAttendanceStudents.map((student) => (
                        <div key={student._id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                          <div className="bg-red-600 p-4 text-white">
                            <h3 className="text-lg font-bold">{student.firstName} {student.lastName}</h3>
                            <p className="text-sm">{student.department}</p>
                            <p className="text-sm">ID: {student.studentId}</p>
                          </div>
                          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-gray-600 font-semibold text-sm">Email</p>
                              <p className="text-gray-800">{student.email}</p>
                            </div>
                            <div>
                              <p className="text-gray-600 font-semibold text-sm">Attendance</p>
                              <p className="text-red-600 font-bold">{student.attendance}%</p>
                            </div>
                             {student.attendanceProofs?.length > 0 && (
                              <div className="md:col-span-2">
                                <h4 className="font-semibold text-sm">Submitted Proofs:</h4>
                                <ul className="list-disc pl-5 text-sm text-gray-700">
                             {student.attendanceProofs.map((proof) => (
                                 <li key={proof._id}>
                                 <a
                                href={`${import.meta.env.VITE_API_URL}/uploads/${proof.proofPath}`}
                                 target="_blank"
                                 rel="noopener noreferrer"
                                className="text-blue-600 underline"
                                 >
                                {proof.reason} ({new Date(proof.submittedAt).toLocaleDateString()})
                                  </a>
                                  </li>
                                   ))}
                                  </ul>
                              </div>
                             )}
                            <div className="md:col-span-2">
                              <button className="bg-blue-600 text-white py-1 px-3 rounded text-sm hover:bg-blue-700">
                                Contact Student
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
                    <svg className="h-12 w-12 text-green-500 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-800 mb-2">No Students with Low Attendance</h3>
                    <p className="text-gray-600">All your assigned students have attendance above 75%.</p>
                  </div>
                )}
                
                {faculty.assignedStudents && faculty.assignedStudents.length > 0 && (
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">All Assigned Students</h3>
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {faculty.assignedStudents.map((student) => (
                            <tr key={student._id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                {student.firstName} {student.lastName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                {student.studentId}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                {student.department}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <span className={`font-medium ${student.attendance < 75 ? 'text-red-600' : 'text-green-600'}`}>
                                  {student.attendance}%
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "profile" && (
              <div>
                <h2 className="text-xl font-bold text-blue-800 mb-6">Faculty Profile</h2>
                
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-blue-800 px-6 py-4">
                    <h3 className="text-lg font-semibold text-white">Personal Details</h3>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Full Name</h4>
                        <p className="text-gray-800">{faculty.firstName} {faculty.lastName}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Email Address</h4>
                        <p className="text-gray-800">{faculty.email}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Department</h4>
                        <p className="text-gray-800">{faculty.department || "N/A"}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Role</h4>
                        <p className="text-gray-800 capitalize">{faculty.role}</p>
                      </div>
                      <div className="md:col-span-2">
                        <h4 className="text-sm font-medium text-gray-500 uppercase mb-1">Assigned Students</h4>
                        <p className="text-gray-800">{faculty.assignedStudents?.length || 0} students</p>
                      </div>
                    </div>
                  </div>
                </div>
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

export default Faculty;