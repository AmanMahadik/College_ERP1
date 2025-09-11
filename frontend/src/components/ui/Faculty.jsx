import React, { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth"; 
import mitLogo from "../../assets/mit_logo.png";

const Faculty = () => {
  const { token, logout, user } = useAuth(); // user contains role, id, etc.
  const [faculty, setFaculty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === "professor") {
      fetch("http://localhost:3002/api/faculty/me", {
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

  if (loading) return <p className="text-center mt-6">Loading...</p>;

  if (!faculty) return <p className="text-center mt-6">No faculty data found</p>;

  // filter low attendance
  const lowAttendanceStudents = faculty.assignedStudents?.filter(
    (stu) => stu.attendance < 75
  ) || [];

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-center mb-6">
          <img src={mitLogo} alt="MIT Logo" className="h-20 w-auto" />
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
          Faculty Dashboard – {faculty.firstName} {faculty.lastName}
        </h2>

        {lowAttendanceStudents.length > 0 ? (
          <div className="space-y-6">
            {lowAttendanceStudents.map((student) => (
              <div key={student._id} className="bg-white shadow-lg rounded-xl overflow-hidden">
                <div className="bg-red-600 p-4 text-white text-center">
                  <h3 className="text-xl font-bold">{student.firstName} {student.lastName}</h3>
                  <p className="text-sm">{student.department}</p>
                  <p className="text-sm">ID: {student.studentId}</p>
                </div>
                <div className="p-4 grid grid-cols-2 gap-4 items-center">
                  <div>
                    <p className="text-gray-600 font-semibold">Email</p>
                    <p className="text-gray-800">{student.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 font-semibold">Attendance</p>
                    <p className="text-red-600 font-bold">{student.attendance}%</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-600 mt-6">
            🎉 Great! No students are below 75% attendance.
          </p>
        )}

        <div className="text-center mt-6">
          <button
            onClick={logout}
            className="bg-red-600 text-white py-2 px-6 rounded-lg shadow hover:bg-red-700 transition duration-200"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Faculty;
