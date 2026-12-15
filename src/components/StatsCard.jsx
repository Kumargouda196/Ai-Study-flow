
function StatsCard({ title, value, subtitle, icon, color }) {

  return (
    <div className="stats-card">

      <div className="stats-top">
        <div>
          <p>{title}</p>
          <h2>{value}</h2>
        </div>

        <div
          className="stats-icon"
          style={{ backgroundColor: color }}
        >
          {icon}
        </div>
      </div>

      <p className="stats-subtitle">{subtitle}</p>

    </div>
  );
}

export default StatsCard;
