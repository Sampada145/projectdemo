import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import "./TeacherStudents.css";

function TeacherStudents() {
  const [groupedStudents, setGroupedStudents] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudents();
  }, []);

  const groupData = (data) => {
    const grouped = {};

    data.forEach((item) => {
      const courseKey = `${item.courseId}_${item.courseName}`;
      const batchKey = `${item.batchId}_${item.batchName}`;

      if (!grouped[courseKey]) {
        grouped[courseKey] = {
          courseId: item.courseId,
          courseName: item.courseName,
          batches: {},
        };
      }

      if (!grouped[courseKey].batches[batchKey]) {
        grouped[courseKey].batches[batchKey] = {
          batchId: item.batchId,
          batchName: item.batchName,
          batchAverageRating: item.batchAverageRating,
          students: [],
        };
      }

      grouped[courseKey].batches[batchKey].students.push({
        studentId: item.studentId,
        studentName: item.studentName,
        email: item.email,
        studentRating: item.studentRating,
        review: item.review,
        attendance: item.attendance,
      });
    });

    return grouped;
  };

  const loadStudents = async () => {
    try {
      setLoading(true);
      const res = await API.get("/teacher/my-students");
      const grouped = groupData(res.data || []);
      setGroupedStudents(grouped);
    } catch (error) {
      console.error("Error loading students:", error);
      setGroupedStudents({});
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="teacher-students-page container mt-4">
      <h2 className="mb-4">My Students</h2>

      {loading ? (
        <p>Loading students...</p>
      ) : Object.keys(groupedStudents).length === 0 ? (
        <p>No students found</p>
      ) : (
        Object.values(groupedStudents).map((course) => (
          <div key={course.courseId} className="course-block mb-5">
            <h3 className="course-title">📘 {course.courseName}</h3>

            {Object.values(course.batches).map((batch) => (
              <div key={batch.batchId} className="batch-block mb-4">
                <div className="batch-header">
                  <h5>📦 {batch.batchName}</h5>
                  <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
                    <span>⭐ Avg Rating: {batch.batchAverageRating || 0}</span>
                    <Link to={`/teacher/batch/${batch.batchId}/attendance`} className="ts-attendance-btn">
                      Manage Attendance
                    </Link>
                  </div>
                </div>

                <div className="students-table-wrapper">
                  <table className="students-table table table-bordered table-hover">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Student Name</th>
                        <th>Email</th>
                        <th>Student Rating</th>
                        <th>Review</th>
                        <th>Attendance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {batch.students.map((student, index) => (
                        <tr key={student.studentId}>
                          <td>{index + 1}</td>
                          <td>{student.studentName}</td>
                          <td>{student.email}</td>
                          <td>
                            {student.studentRating
                              ? `⭐ ${student.studentRating}`
                              : "Not Rated"}
                          </td>
                          <td>{student.review || "No Review"}</td>
                          <td>{student.attendance || 0}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

export default TeacherStudents;