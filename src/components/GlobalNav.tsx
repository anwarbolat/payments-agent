import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import GlobalHeader from "carbon-react/lib/components/global-header";
import Box from "carbon-react/lib/components/box";
import Divider from "carbon-react/lib/components/divider";
import { Menu, MenuItem, MenuDivider } from "carbon-react/lib/components/menu";
import { SidebarContext } from "../context/SidebarContext";

export default function GlobalNav() {
  const navigate = useNavigate();
  const { setOpen: setSidebarOpen, setSidebarMode } = useContext(SidebarContext);

  const openSidebar = (mode: "chat" | "insights") => {
    setSidebarMode(mode);
    setSidebarOpen(true);
  };

  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, height: "40px" }}>
    <GlobalHeader
      logo={
        <Link to="/" aria-label="Sage home">
          <img src="/sage-logo.svg" alt="Sage" width={40} height={23} style={{ position: "relative", top: "2px" }} />
        </Link>
      }
    >
      <Divider type="vertical" variant="prominent" inverse h={24} p={0} mx="8px" aria-hidden />
      <Menu menuType="black">
        <MenuItem
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate("/");
          }}
        >
          Sage AI SMB Platform
        </MenuItem>
      </Menu>
      <Box flexGrow={1} />
      <Menu menuType="black">
        <MenuItem icon="alert" href="#notifications">
          Notifications
        </MenuItem>
        <MenuItem submenu="Profile">
          <MenuItem href="#my-profile">My profile</MenuItem>
          <MenuItem href="#settings">Settings</MenuItem>
        </MenuItem>
        <MenuItem submenu="Rose & Rye Bakery Ltd">
          <MenuItem href="#switch-business">Switch business</MenuItem>
        </MenuItem>
        <MenuItem submenu="Help">
          <MenuItem href="#support">Support</MenuItem>
          <MenuItem href="#docs">Documentation</MenuItem>
        </MenuItem>
      </Menu>
      <Divider type="vertical" variant="prominent" inverse h={24} p={0} mx="8px" aria-hidden />
      <Menu menuType="black">
        <MenuItem submenu={<span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}><img src="/copilot-logo.svg" alt="" width={24} height={24} />Copilot</span>}>
          <MenuItem
            onClick={() => openSidebar("chat")}
          >
            Chat
          </MenuItem>
          <MenuItem
            onClick={() => openSidebar("insights")}
          >
            Insights
          </MenuItem>
          <MenuDivider />
          <MenuItem href="#copilot-settings" icon="filter_new">Copilot settings</MenuItem>
        </MenuItem>
      </Menu>
    </GlobalHeader>
    </div>
  );
}
