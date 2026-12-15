
import {
  BookOpen,
  LayoutDashboard,
  CalendarDays,
  GraduationCap,
  PanelLeftOpen,
  PanelLeftClose
} from "lucide-react";

function Sidebar({
  activePage,
  setActivePage,
  sidebarOpen,
  setSidebarOpen
}) {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Schedule", icon: CalendarDays },
    { name: "Achievements", icon: GraduationCap }
  ];

  return (
    <aside
      className={`sidebar study-sidebar ${
        sidebarOpen ? "expanded" : "collapsed"
      }`}
    >
      <div className="study-sidebar-header">
        <div className="sidebar-logo">
          <BookOpen size={25} />
          {sidebarOpen && <h2>AI StudyFlow</h2>}
        </div>

        <button
          type="button"
          className="sidebar-toggle"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          {sidebarOpen
            ? <PanelLeftClose size={20} />
            : <PanelLeftOpen size={20} />}
        </button>
      </div>

      {sidebarOpen && (
        <p className="menu-heading">MENU</p>
      )}

      <nav className="study-sidebar-nav">
        {menuItems.map(item => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.name}
              title={!sidebarOpen ? item.name : ""}
              className={
                activePage === item.name
                  ? "menu-item active"
                  : "menu-item"
              }
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={19} />
              {sidebarOpen && <span>{item.name}</span>}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;