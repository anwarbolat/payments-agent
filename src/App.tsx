import { useState } from "react";
import Box from "carbon-react/lib/components/box";
import {
  VerticalMenu,
  VerticalMenuItem,
} from "carbon-react/lib/components/vertical-menu";
import GlobalNav from "./components/GlobalNav";
import DesignPlaygroundPage from "./pages/DesignPlaygroundPage";
import CarbonComponentsPage from "./pages/CarbonComponentsPage";
import ExamplePage1 from "./pages/ExamplePage1";
import ExamplePage2 from "./pages/ExamplePage2";
import ExamplePage3 from "./pages/ExamplePage3";
import ExamplePage4 from "./pages/ExamplePage4";
import ExamplePage5 from "./pages/ExamplePage5";

type Page =
  | "home"
  | "carbon-components"
  | "example-page-1"
  | "example-page-2"
  | "example-page-3"
  | "example-page-4"
  | "example-page-5";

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
            <VerticalMenuItem
              title="Example page 1"
              iconType="page"
              active={activePage === "example-page-1"}
              onClick={() => setActivePage("example-page-1")}
            />
            <VerticalMenuItem
              title="Example page 2"
              iconType="page"
              active={activePage === "example-page-2"}
              onClick={() => setActivePage("example-page-2")}
            />
            <VerticalMenuItem
              title="Example page 3"
              iconType="page"
              active={activePage === "example-page-3"}
              onClick={() => setActivePage("example-page-3")}
            />
            <VerticalMenuItem
              title="Example page 4"
              iconType="page"
              active={activePage === "example-page-4"}
              onClick={() => setActivePage("example-page-4")}
            />
            <VerticalMenuItem
              title="Example page 5"
              iconType="page"
              active={activePage === "example-page-5"}
              onClick={() => setActivePage("example-page-5")}
            />
          </VerticalMenu>
        </Box>
        <Box as="main" flex={1} className="mainContent">
          {activePage === "home" && <DesignPlaygroundPage />}
          {activePage === "carbon-components" && <CarbonComponentsPage />}
          {activePage === "example-page-1" && <ExamplePage1 />}
          {activePage === "example-page-2" && <ExamplePage2 />}
          {activePage === "example-page-3" && <ExamplePage3 />}
          {activePage === "example-page-4" && <ExamplePage4 />}
          {activePage === "example-page-5" && <ExamplePage5 />}
        </Box>
      </Box>
    </Box>
  );
}
