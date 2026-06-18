import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import "./TeacherCourses.css";

function TeacherCourses() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const res = await API.get("/teacher/my-courses");
      setCourses(res.data);
    } catch (error) {
      console.error("Error loading courses:", error);
    }
  };

  return (
    <div className="tc-page">
      <h2 className="tc-title">My Courses</h2>

      {courses.length === 0 ? (
        <p className="tc-empty">No courses assigned.</p>
      ) : (
        courses.map((course) => (
          <div key={course.courseId} className="tc-card">
            <div className="tc-card-body">
              <h3 className="tc-course-name">{course.courseName}</h3>
              <p className="tc-course-desc">{course.description}</p>
              <p className="tc-course-price"><strong>Price:</strong> ₹ {course.price}</p>

              <h5 className="tc-batches-heading">Batches</h5>

              {course.batches && course.batches.length > 0 ? (
                <ul className="tc-batch-list">
                  {course.batches.map((batch) => (
                    <li key={batch.batchId} className="tc-batch-item">
                      <strong className="tc-batch-name">{batch.batchName}</strong>
                      <span>📅 {batch.startDate} → {batch.endDate}</span>
                      <span>⏳ {batch.durationInMonths} Months</span>
                      <span className="tc-batch-rating">⭐ {batch.averageRating || 0} / 5</span>
                      <Link to={`/teacher/batch/${batch.batchId}/lectures`} className="tc-view-btn">
                        Manage Lectures
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="tc-no-batches">No batches available</p>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default TeacherCourses;


// import React, { useEffect, useState } from "react";
// import API from "../../services/api";
// import "./TeacherCourses.css";

// function TeacherCourses() {
//   const [courses, setCourses] = useState([]);
//   const [studentsMap, setStudentsMap] = useState({});
//   const [openBatch, setOpenBatch] = useState(null);

//   useEffect(() => {
//     loadCourses();
//   }, []);

//   const loadCourses = async () => {
//     try {
//       const res = await API.get("/teacher/my-courses");
//       setCourses(res.data);
//     } catch (error) {
//       console.error("Error loading courses:", error);
//     }
//   };

//   const loadBatchStudents = async (courseId, batchId) => {
//     try {
//       if (openBatch === batchId) {
//         setOpenBatch(null);
//         return;
//       }

//       const res = await API.get(`/teacher/my-students?courseId=${courseId}&batchId=${batchId}`);

//       setStudentsMap((prev) => ({
//         ...prev,
//         [batchId]: res.data
//       }));

//       setOpenBatch(batchId);
//     } catch (error) {
//       console.error("Error loading batch students:", error);
//     }
//   };

//   return (
//     <div className="tc-page">
//       <h2 className="tc-title">My Courses</h2>

//       {courses.length === 0 ? (
//         <p className="tc-empty">No courses assigned.</p>
//       ) : (
//         courses.map((course) => (
//           <div key={course.courseId} className="tc-card">
//             <div className="tc-card-body">
//               <h3 className="tc-course-name">{course.courseName}</h3>
//               <p className="tc-course-desc">{course.description}</p>
//               <p className="tc-course-price">
//                 <strong>Price:</strong> ₹ {course.price}
//               </p>

//               <h5 className="tc-batches-heading">Batches</h5>

//               {course.batches?.length > 0 ? (
//                 <ul className="tc-batch-list">
//                   {course.batches.map((batch) => (
//                     <li key={batch.batchId} className="tc-batch-item">
//                       <strong className="tc-batch-name">{batch.batchName}</strong>
//                       <span>📅 {batch.startDate} → {batch.endDate}</span>
//                       <span>⏳ {batch.durationInMonths} Months</span>
//                       <span className="tc-batch-rating">
//                         ⭐ {batch.averageRating || 0} / 5
//                       </span>

//                       <button
//                         className="tc-view-btn"
//                         onClick={() => loadBatchStudents(course.courseId, batch.batchId)}
//                       >
//                         {openBatch === batch.batchId ? "Hide Students" : "View Students"}
//                       </button>

//                       {openBatch === batch.batchId && (
//                         <div className="tc-students-box">
//                           {studentsMap[batch.batchId]?.length > 0 ? (
//                             <table className="tc-students-table">
//                               <thead>
//                                 <tr>
//                                   <th>#</th>
//                                   <th>Name</th>
//                                   <th>Email</th>
//                                   <th>Rating</th>
//                                   <th>Review</th>
//                                 </tr>
//                               </thead>
//                               <tbody>
//                                 {studentsMap[batch.batchId].map((s, index) => (
//                                   <tr key={index}>
//                                     <td>{index + 1}</td>
//                                     <td>{s.studentName}</td>
//                                     <td>{s.email}</td>
//                                     <td>{s.studentRating ? `⭐ ${s.studentRating}` : "Not Rated"}</td>
//                                     <td>{s.review || "No Review"}</td>
//                                   </tr>
//                                 ))}
//                               </tbody>
//                             </table>
//                           ) : (
//                             <p>No students in this batch</p>
//                           )}
//                         </div>
//                       )}
//                     </li>
//                   ))}
//                 </ul>
//               ) : (
//                 <p className="tc-no-batches">No batches available</p>
//               )}
//             </div>
//           </div>
//         ))
//       )}
//     </div>
//   );
// }

// export default TeacherCourses;