import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import mitLogo from "../../assets/mit_logo.png";
import axios from "axios";

const Admin = () => {
  const { logout, token, user } = useAuth();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [selectedMentor, setSelectedMentor] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [newMentor, setNewMentor] = useState("");
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [defaulters, setDefaulters] = useState([]);
  const [cleared, setCleared] = useState([]);
  const [activeStudentTab, setActiveStudentTab] = useState("defaulters");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const studentRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/students/low-attendance`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const facultyRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/faculty`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setStudents(studentRes.data);
        const defaultersList = studentRes.data.filter((s) => s.attendance < 75);
        const clearedList = studentRes.data.filter((s) => s.attendance >= 75);

        setDefaulters(defaultersList);
        setCleared(clearedList);
        setFaculty(facultyRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [token]);

  
   useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const jwtToken = user?.token || localStorage.getItem("token");
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/attendance/submit-proof/all`,
          { headers: { Authorization: `Bearer ${jwtToken}` } }
        );

        const latestSubmissions = res.data.reduce((acc, current) => {
          const existing = acc.find(item => item.studentId === current.studentId);
          if (!existing || new Date(current.submittedAt) > new Date(existing.submittedAt)) {
            return [...acc.filter(item => item.studentId !== current.studentId), current];
          }
          return acc;
        }, []);

        setSubmissions(latestSubmissions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingSubmissions(false);
      }
    };

    fetchSubmissions();
  }, [user]);

  const deletePreviousSubmissions = async (studentId) => {
    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/attendance/submit-proof/${studentId}/previous`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error("Error deleting previous submissions:", err);
    }
  };
  const downloadDefaulterCSV = () => {
  if (defaulters.length === 0) {
    alert("No defaulter students to download.");
    return;
  }
//csv file download
  const csvRows = [
    ["First Name", "Last Name", "Attendance", "Mentor"],
    ...defaulters.map((s) => [
      s.firstName,
      s.lastName,
      `${s.attendance}%`,
      getMentorNameById(s.mentor),
    ]),
  ];

  const csvContent =
    "data:text/csv;charset=utf-8," +
    csvRows.map((e) => e.join(",")).join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "defaulter_students.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
  const assignMentor = async () => {
    if (!selectedMentor || selectedStudents.length === 0) {
      alert("Select a mentor and at least one student.");
      return;
    }

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/students/assign-mentor`,
        { 
          studentIds: selectedStudents, 
          mentor : selectedMentor   
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

    
      const studentRes = await axios.get(
        `${import.meta.env.VITE_API_URL}/students/low-attendance`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setStudents(studentRes.data);
      
      const facultyRes = await axios.get(
        `${import.meta.env.VITE_API_URL}/faculty`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setFaculty(facultyRes.data);

      setSelectedMentor("");
      setSelectedStudents([]);
      alert("Mentor assigned successfully!");
    } catch (err) {
      console.error("Error assigning mentor:", err);
      alert("Error assigning mentor. Please try again.");
    }
  };

  
  const toggleStudentSelection = (id) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };
const getMentorNameById = (mentorId) => {
  if (!mentorId) return "Not Assigned";
  
  
  const mentor = faculty.find(f => f._id === mentorId);
  
  
  return mentor ? `${mentor.firstName} ${mentor.lastName}` : "Error: ID not found";
};
  
  const removeFaculty = async (id) => {
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/faculty/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFaculty((prev) => prev.filter((f) => f._id !== id));
    } catch (err) {
      console.error("Error removing faculty:", err);
    }
  };

  
  const addFaculty = async () => {
    if (!newMentor.trim()) {
      alert("Enter mentor name.");
      return;
    }

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/faculty`,
        { name: newMentor.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFaculty((prev) => [...prev, res.data]);
      setNewMentor("");
    } catch (err) {
      console.error("Error adding faculty:", err);
    }
  };


  const removeStudent = async (id) => {
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      console.error("Error removing student:", err);
    }
  };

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
            <span className="mr-4 text-sm text-gray-700">Welcome, Admin</span>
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
                className={`py-3 px-6 font-medium text-sm ${activeTab === "mentor" ? "text-blue-800 border-b-2 border-blue-800" : "text-gray-600"}`}
                onClick={() => setActiveTab("mentor")}
              >
                Mentor Assignment
              </button>
              <button
                className={`py-3 px-6 font-medium text-sm ${activeTab === "faculty" ? "text-blue-800 border-b-2 border-blue-800" : "text-gray-600"}`}
                onClick={() => setActiveTab("faculty")}
              >
                Faculty Management
              </button>
              <button
                className={`py-3 px-6 font-medium text-sm ${activeTab === "students" ? "text-blue-800 border-b-2 border-blue-800" : "text-gray-600"}`}
                onClick={() => setActiveTab("students")}
              >
                Student Management
              </button>
              <button
                className={`py-3 px-6 font-medium text-sm ${activeTab === "submissions" ? "text-blue-800 border-b-2 border-blue-800" : "text-gray-600"}`}
                onClick={() => setActiveTab("submissions")}
              >
                Attendance Submissions
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "dashboard" && (
              <div>
                <h2 className="text-xl font-bold text-blue-800 mb-6">Admin Dashboard</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h3 className="text-lg font-semibold text-blue-800 mb-2">Low Attendance Students</h3>
                    <p className="text-3xl font-bold text-blue-600">{students.length}</p>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                    <h3 className="text-lg font-semibold text-green-800 mb-2">Faculty Members</h3>
                    <p className="text-3xl font-bold text-green-600">{faculty.length}</p>
                  </div>
                  
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                    <h3 className="text-lg font-semibold text-purple-800 mb-2">Pending Submissions</h3>
                    <p className="text-3xl font-bold text-purple-600">{submissions.length}</p>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button 
                      onClick={() => setActiveTab("mentor")}
                      className="bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-blue-700"
                    >
                      Assign Mentors
                    </button>
                    <button 
                      onClick={() => setActiveTab("faculty")}
                      className="bg-green-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-green-700"
                    >
                      Manage Faculty
                    </button>
                    <button 
                      onClick={() => setActiveTab("students")}
                      className="bg-yellow-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-yellow-700"
                    >
                      Manage Students
                    </button>
                    <button 
                      onClick={() => setActiveTab("submissions")}
                      className="bg-purple-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-purple-700"
                    >
                      Review Submissions
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "mentor" && (
              <div>
                <h2 className="text-xl font-bold text-blue-800 mb-6">Mentor Assignment</h2>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Assign Mentor to Low Attendance Students</h3>
                  <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4 mb-4">
                    <select
                      value={selectedMentor}
                      onChange={(e) => setSelectedMentor(e.target.value)}
                      className="border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Mentor</option>
                      {faculty.map((f) => (
                        <option key={f._id} value={f._id}>
                          {f.firstName} {f.lastName}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={assignMentor}
                      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 whitespace-nowrap"
                    >
                      Assign Mentor
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    {students.map((student) => (
                      <div
                        key={student._id}
                        className={`p-4 border rounded cursor-pointer ${
                          selectedStudents.includes(student._id)
                            ? "bg-blue-100 border-blue-500"
                            : "bg-white border-gray-200"
                        }`}
                        onClick={() => toggleStudentSelection(student._id)}
                      >
                        <p className="font-medium text-gray-800">
                          {student.firstName} {student.lastName}
                        </p>
                        <p className="text-sm text-gray-600">
                          Attendance: {student.attendance}% | Mentor:{" "}
                          {getMentorNameById(student.mentor)|| "Not Assigned"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "faculty" && (
              <div>
                <h2 className="text-xl font-bold text-blue-800 mb-6">Faculty Management</h2>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Faculty</h3>
                  <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
                    <input
                      type="text"
                      value={newMentor}
                      onChange={(e) => setNewMentor(e.target.value)}
                      placeholder="Enter faculty name"
                      className="border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      onClick={addFaculty}
                      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 whitespace-nowrap"
                    >
                      Add Faculty
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Faculty List</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Students</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {faculty.map((f) => (
                          <tr key={f._id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                              {f.firstName} {f.lastName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                              {f.assignedStudents ? f.assignedStudents.length : 0} students
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <button
                                onClick={() => removeFaculty(f._id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

           {activeTab === "students" && (
  <div>
    <h2 className="text-xl font-bold text-blue-800 mb-6">Student Management</h2>

    {/* Student Sub-tabs */}
    <div className="flex border-b mb-4">
      <button
        className={`py-2 px-4 font-medium text-sm ${
          activeStudentTab === "defaulters"
            ? "text-red-700 border-b-2 border-red-700"
            : "text-gray-600"
        }`}
        onClick={() => setActiveStudentTab("defaulters")}
      >
        Defaulter Students
      </button>
      <button
        className={`py-2 px-4 font-medium text-sm ${
          activeStudentTab === "cleared"
            ? "text-green-700 border-b-2 border-green-700"
            : "text-gray-600"
        }`}
        onClick={() => setActiveStudentTab("cleared")}
      >
        Cleared Students
      </button>
    </div>

    {/* CSV Download for Defaulters */}
    {activeStudentTab === "defaulters" && (
      <div className="flex justify-end mb-4">
        <button
          onClick={downloadDefaulterCSV}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
        >
          Download Defaulter CSV
        </button>
      </div>
    )}

    {/* Student Lists */}
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Attendance
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Mentor
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {(activeStudentTab === "defaulters" ? defaulters : cleared).map(
              (s) => (
                <tr key={s._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    {s.firstName} {s.lastName}
                  </td>
                  <td
                    className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${
                      s.attendance < 75
                        ? "text-red-600"
                        : "text-green-600"
                    }`}
                  >
                    {s.attendance}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    {getMentorNameById(s.mentor) || "None"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => removeStudent(s._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)}


            {activeTab === "submissions" && (
              <div>
                <h2 className="text-xl font-bold text-blue-800 mb-6">Attendance Proof Submissions</h2>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  {loadingSubmissions ? (
                    <div className="flex justify-center items-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  ) : submissions.length === 0 ? (
                    <p className="text-gray-600 py-4 text-center">No submissions yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Proof</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted At</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {submissions.map((s) => (
                            <tr key={s._id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                {s.studentId}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                {s.reason}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <a
                                  href={`${import.meta.env.VITE_API_URL}/uploads/${s.proofPath}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-800"
                                >
                                  View Document
                                </a>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                {new Date(s.submittedAt).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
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

export default Admin;