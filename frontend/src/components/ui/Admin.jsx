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

  // Attendance submissions
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);

  // Fetch low attendance students + faculty
  useEffect(() => {
    const fetchData = async () => {
      try {
        const studentRes = await axios.get(
          "http://localhost:3002/api/students/low-attendance",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const facultyRes = await axios.get("http://localhost:3002/api/faculty", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setStudents(studentRes.data);
        setFaculty(facultyRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [token]);

  // Fetch attendance submissions
  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const jwtToken = user?.token || localStorage.getItem("token");

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/attendance/submit-proof/all`,
          { headers: { Authorization: `Bearer ${jwtToken}` } }
        );

        setSubmissions(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingSubmissions(false);
      }
    };

    fetchSubmissions();
  }, [user]);

  // Assign mentor
  const assignMentor = async () => {
    if (!selectedMentor || selectedStudents.length === 0) {
      alert("Select a mentor and at least one student.");
      return;
    }

    try {
      await axios.post(
        "http://localhost:3002/api/students/assign-mentor",
        { studentIds: selectedStudents, mentor: selectedMentor },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh students
      const res = await axios.get(
        "http://localhost:3002/api/students/low-attendance",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setStudents(res.data);

      setSelectedMentor("");
      setSelectedStudents([]);
      alert("Mentor assigned successfully!");
    } catch (err) {
      console.error("Error assigning mentor:", err);
    }
  };

  // Toggle student selection
  const toggleStudentSelection = (id) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  // Remove faculty
  const removeFaculty = async (id) => {
    try {
      await axios.delete(`http://localhost:3002/api/faculty/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFaculty((prev) => prev.filter((f) => f._id !== id));
    } catch (err) {
      console.error("Error removing faculty:", err);
    }
  };

  // Add new faculty
  const addFaculty = async () => {
    if (!newMentor.trim()) {
      alert("Enter mentor name.");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:3002/api/faculty",
        { name: newMentor.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFaculty((prev) => [...prev, res.data]);
      setNewMentor("");
    } catch (err) {
      console.error("Error adding faculty:", err);
    }
  };

  // Remove student
  const removeStudent = async (id) => {
    try {
      await axios.delete(`http://localhost:3002/api/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      console.error("Error removing student:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex flex-col">
      <div className="max-w-6xl mx-auto flex-grow">
        {/* MIT Logo */}
        <div className="flex justify-center mb-6">
          <img src={mitLogo} alt="MIT Logo" className="h-20 w-auto" />
        </div>

        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Admin Dashboard
        </h2>

        {/* Mentor Assignment */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-8">
          <h3 className="text-xl font-semibold mb-4">
            Assign Mentor to Low Attendance Students
          </h3>
          <div className="flex space-x-4 mb-4">
            <select
              value={selectedMentor}
              onChange={(e) => setSelectedMentor(e.target.value)}
              className="border border-gray-300 rounded p-2"
            >
              <option value="">Select Mentor</option>
              {faculty.map((f) => (
                <option key={f._id} value={`${f.firstName} ${f.lastName}`}>
                  {f.firstName} {f.lastName}
                </option>
              ))}
            </select>
            <button
              onClick={assignMentor}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Assign
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {students.map((student) => (
              <div
                key={student._id}
                className={`p-4 border rounded cursor-pointer ${
                  selectedStudents.includes(student._id)
                    ? "bg-blue-100 border-blue-500"
                    : "bg-white"
                }`}
                onClick={() => toggleStudentSelection(student._id)}
              >
                <p className="font-medium">
                  {student.firstName} {student.lastName}
                </p>
                <p className="text-sm text-gray-600">
                  Attendance: {student.attendance}% | Mentor:{" "}
                  {student.mentor || "Not Assigned"}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Faculty Management */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-8">
          <h3 className="text-xl font-semibold mb-4">Faculty Management</h3>
          <ul className="space-y-2">
            {faculty.map((f) => (
              <li
                key={f._id}
                className="flex justify-between items-center border p-2 rounded"
              >
                <span>
                  {f.firstName} {f.lastName}
                </span>
                <button
                  onClick={() => removeFaculty(f._id)}
                  className="text-red-600 hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Student Management */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-8">
          <h3 className="text-xl font-semibold mb-4">
            Low Attendance Student Management
          </h3>
          <ul className="space-y-2">
            {students.map((s) => (
              <li
                key={s._id}
                className="flex justify-between items-center border p-2 rounded"
              >
                <span>
                  {s.firstName} {s.lastName} ({s.attendance}%) – Mentor:{" "}
                  {s.mentor || "None"}
                </span>
                <button
                  onClick={() => removeStudent(s._id)}
                  className="text-red-600 hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Attendance Proof Submissions */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-8">
          <h3 className="text-xl font-semibold mb-4">
            Attendance Proof Submissions
          </h3>
          {loadingSubmissions ? (
            <p>Loading submissions...</p>
          ) : submissions.length === 0 ? (
            <p>No submissions yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="px-4 py-2 border">Student ID</th>
                    <th className="px-4 py-2 border">Reason</th>
                    
                    <th className="px-4 py-2 border">Proof</th>
                    <th className="px-4 py-2 border">Submitted At</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((s) => (
                    <tr key={s._id} className="text-center">
                      <td className="px-4 py-2 border">{s.studentId}</td>
                      <td className="px-4 py-2 border">{s.reason}</td>
                      
                      <td className="px-4 py-2 border">
                        <a
                          href={`http://localhost:3002/uploads/${s.proofPath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline"
                        >
                          View
                        </a>
                      </td>
                      <td className="px-4 py-2 border">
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

      {/* Logout */}
      <div className="text-center mt-4">
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="bg-red-600 text-white py-2 px-6 rounded-lg shadow hover:bg-red-700 transition duration-200"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Admin;
