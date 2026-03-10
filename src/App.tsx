import { useState } from "react";
import Box from "carbon-react/lib/components/box";
import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";
import GlobalNav from "./components/GlobalNav";
import DesignPlaygroundPage from "./pages/DesignPlaygroundPage";
import CarbonComponentsPage from "./pages/CarbonComponentsPage";

type Page = "home" | "carbon-components";

export default function App() {
  const [activePage, setActivePage] = useState<Page>("home");

  return (
    <Box display="flex" flexDirection="column" minHeight="100vh">
      <GlobalNav />
      <Box display="flex" flex={1} className="appBody">
        <Box className="sidebarWrapper">
          <VerticalMenu
            aria-label="Site navigation"
            width="300px"
            height="100%"
          >
            <VerticalMenuItem
              title="Home"
              iconType="home"
              active={activePage === "home"}
              onClick={() => setActivePage("home")}
            />
            <VerticalMenuItem
              title="Carbon components"
              iconType="boxed_shapes"
              active={activePage === "carbon-components"}
              onClick={() => setActivePage("carbon-components")}
            />
            <VerticalMenuItem title="Example page 1" iconType="page" />
            <VerticalMenuItem title="Example page 2" iconType="page" />
            <VerticalMenuItem title="Example page 3" iconType="page" />
            <VerticalMenuItem title="Example page 4" iconType="page" />
            <VerticalMenuItem title="Example page 5" iconType="page" />
          </VerticalMenu>
        </Box>
        <Box as="main" flex={1} className="mainContent">
          {activePage === "home" && <DesignPlaygroundPage />}
          {activePage === "carbon-components" && <CarbonComponentsPage />}
        </Box>
      </Box>
    </Box>
  );
}
