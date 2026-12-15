
function SubjectCard({ subject, progress, color }) {
  return (
    <div className="subject-card">
      <div className="subject-info">
        <h3>{subject}</h3>
        <span>{progress}%</span>
      </div>

      <div className="subject-progress-track">
        <div
          className="subject-progress-fill"
          style={{
            width: `${progress}%`,
            backgroundColor: color
          }}
        />
      </div>
    </div>
  );
}

export default SubjectCard;
