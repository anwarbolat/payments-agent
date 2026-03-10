import { useState } from "react";
import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";

// Buttons & actions
import Button from "carbon-react/lib/components/button/__next__";
import ButtonBar from "carbon-react/lib/components/button-bar";
import {
  ButtonToggle,
  ButtonToggleGroup,
} from "carbon-react/lib/components/button-toggle";
import IconButton from "carbon-react/lib/components/icon-button";
import MultiActionButton from "carbon-react/lib/components/multi-action-button";
import SplitButton from "carbon-react/lib/components/split-button";

// Form inputs
import { Checkbox } from "carbon-react/lib/components/checkbox";
import Switch from "carbon-react/lib/components/switch";
import Textbox from "carbon-react/lib/components/textbox";
import Textarea from "carbon-react/lib/components/textarea";
import Search from "carbon-react/lib/components/search";
import {
  Select,
  Option,
} from "carbon-react/lib/components/select";
import {
  RadioButton,
  RadioButtonGroup,
} from "carbon-react/lib/components/radio-button";

// Layout
import Card, { CardFooter } from "carbon-react/lib/components/card";
import Hr from "carbon-react/lib/components/hr";
import { Tile, TileContent } from "carbon-react/lib/components/tile";
import DismissibleBox from "carbon-react/lib/components/dismissible-box";
import { Dl, Dt, Dd } from "carbon-react/lib/components/definition-list";

// Navigation
import {
  Accordion,
  AccordionGroup,
} from "carbon-react/lib/components/accordion";
import {
  Breadcrumbs,
  Crumb,
} from "carbon-react/lib/components/breadcrumbs";
import {
  Tabs,
  Tab,
  TabList,
  TabPanel,
} from "carbon-react/lib/components/tabs/__next__";
import Pager from "carbon-react/lib/components/pager";
import ProgressTracker from "carbon-react/lib/components/progress-tracker";
import {
  StepSequence,
  StepSequenceItem,
} from "carbon-react/lib/components/step-sequence";
import Link from "carbon-react/lib/components/link";

// Feedback & status
import Badge from "carbon-react/lib/components/badge";
import Pill from "carbon-react/lib/components/pill";
import Loader from "carbon-react/lib/components/loader/__next__";
import Message from "carbon-react/lib/components/message";

// Overlays
import Dialog from "carbon-react/lib/components/dialog";
import Drawer from "carbon-react/lib/components/drawer";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";

// Data display
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import Portrait from "carbon-react/lib/components/portrait";
import Profile from "carbon-react/lib/components/profile";

// Utility
import Icon from "carbon-react/lib/components/icon";
import Help from "carbon-react/lib/components/help";

// ─── Stateful preview wrappers ───────────────────────────────────────────────

function CheckboxPreview() {
  const [checked, setChecked] = useState(false);
  return (
    <Checkbox
      label="Accept terms"
      checked={checked}
      onChange={() => setChecked((c) => !c)}
      id="prev-checkbox"
      name="prev-checkbox"
    />
  );
}

function SwitchPreview() {
  const [checked, setChecked] = useState(false);
  return (
    <Switch
      label="Enable feature"
      checked={checked}
      onChange={() => setChecked((c) => !c)}
      id="prev-switch"
      name="prev-switch"
    />
  );
}

function TextboxPreview() {
  const [val, setVal] = useState("");
  return (
    <Textbox
      label="Label"
      value={val}
      onChange={(e) => setVal(e.target.value)}
    />
  );
}

function TextareaPreview() {
  const [val, setVal] = useState("");
  return (
    <Textarea
      label="Notes"
      value={val}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
        setVal(e.target.value)
      }
    />
  );
}

function SearchPreview() {
  const [val, setVal] = useState("");
  return (
    <Search
      value={val}
      onChange={(e) => setVal(e.target.value)}
      placeholder="Search…"
    />
  );
}

function SelectPreview() {
  const [val, setVal] = useState("");
  return (
    <Select
      label="Choose one"
      value={val}
      onChange={(e) => setVal(e.target.value)}
    >
      <Option text="Option A" value="a" />
      <Option text="Option B" value="b" />
      <Option text="Option C" value="c" />
    </Select>
  );
}

function RadioPreview() {
  const [val, setVal] = useState("a");
  return (
    <RadioButtonGroup
      name="prev-radio"
      legend="Choose"
      value={val}
      onChange={(e) => setVal(e.target.value)}
    >
      <RadioButton id="r1" value="a" label="Option A" />
      <RadioButton id="r2" value="b" label="Option B" />
    </RadioButtonGroup>
  );
}

function ButtonTogglePreview() {
  const [val, setVal] = useState("a");
  return (
    <ButtonToggleGroup
      id="prev-btg"
      label="View"
      value={val}
      onChange={(_e: React.MouseEvent<HTMLButtonElement>, v?: string) =>
        setVal(v ?? "")
      }
    >
      <ButtonToggle value="a">Day</ButtonToggle>
      <ButtonToggle value="b">Week</ButtonToggle>
      <ButtonToggle value="c">Month</ButtonToggle>
    </ButtonToggleGroup>
  );
}

function AccordionPreview() {
  return (
    <AccordionGroup>
      <Accordion title="Section one">
        <Typography variant="p" as="p">
          Content here.
        </Typography>
      </Accordion>
      <Accordion title="Section two">
        <Typography variant="p" as="p">
          More content.
        </Typography>
      </Accordion>
    </AccordionGroup>
  );
}

function TabsPreview() {
  return (
    <Tabs>
      <TabList ariaLabel="Navigation tabs">
        <Tab id="tab1" controls="panel1" label="First" />
        <Tab id="tab2" controls="panel2" label="Second" />
      </TabList>
      <TabPanel id="panel1" tabId="tab1">
        <Typography variant="p" as="p">
          First tab content.
        </Typography>
      </TabPanel>
      <TabPanel id="panel2" tabId="tab2">
        <Typography variant="p" as="p">
          Second tab content.
        </Typography>
      </TabPanel>
    </Tabs>
  );
}

function DialogPreview() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog
        open={open}
        onCancel={() => setOpen(false)}
        title="Example dialog"
      >
        <Typography variant="p" as="p">
          Dialog content goes here.
        </Typography>
      </Dialog>
    </>
  );
}

function DrawerPreview() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative", overflow: "hidden", height: "80px" }}>
      <Button onClick={() => setOpen((o) => !o)}>
        {open ? "Close drawer" : "Open drawer"}
      </Button>
      <Drawer
        expandedWidth="60%"
        animationDuration="0.15s"
        sidebar={
          <Typography variant="p" as="p">
            Sidebar
          </Typography>
        }
        expanded={open}
        onChange={() => setOpen((o) => !o)}
      >
        <span />
      </Drawer>
    </div>
  );
}

function DismissibleBoxPreview() {
  const [open, setOpen] = useState(true);
  return open ? (
    <DismissibleBox onClose={() => setOpen(false)}>
      <Typography variant="p" as="p">
        Dismissible content
      </Typography>
    </DismissibleBox>
  ) : (
    <Button onClick={() => setOpen(true)}>Show again</Button>
  );
}

function PagerPreview() {
  const [page, setPage] = useState(1);
  return (
    <Pager
      currentPage={page}
      totalRecords={100}
      pageSize={10}
      onPagination={(p) => setPage(p)}
    />
  );
}

// ─── Placeholder for system/abstract components ──────────────────────────────

function AbstractPlaceholder({ label }: { label: string }) {
  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      height="60px"
    >
      <Typography variant="small" as="span" color="blackOpacity55">
        {label}
      </Typography>
    </Box>
  );
}

// ─── Component card ───────────────────────────────────────────────────────────

type ComponentEntry = {
  name: string;
  slug: string;
  preview: React.ReactNode;
};

function ComponentCard({ comp }: { comp: ComponentEntry }) {
  return (
    <div className="componentCard">
      <div className="componentCard__preview">{comp.preview}</div>
      <div className="componentCard__footer">
        <span className="componentCard__name">{comp.name}</span>
        <a
          href={`https://carbon.sage.com/?path=/docs/${comp.slug}`}
          target="_blank"
          rel="noreferrer"
          className="componentCard__link"
          onClick={(e) => e.stopPropagation()}
        >
          Docs ↗
        </a>
      </div>
    </div>
  );
}

// ─── Component groups ─────────────────────────────────────────────────────────

type GroupEntry = {
  title: string;
  description: string;
  components: ComponentEntry[];
};

const GROUPS: GroupEntry[] = [
  {
    title: "Form inputs",
    description: "Components for capturing user data in forms.",
    components: [
      { name: "Checkbox", slug: "checkbox", preview: <CheckboxPreview /> },
      { name: "Switch", slug: "switch", preview: <SwitchPreview /> },
      { name: "Textbox", slug: "textbox", preview: <TextboxPreview /> },
      { name: "Textarea", slug: "textarea", preview: <TextareaPreview /> },
      { name: "Search", slug: "search", preview: <SearchPreview /> },
      { name: "Select", slug: "select", preview: <SelectPreview /> },
      {
        name: "Radio Button",
        slug: "radio-button",
        preview: <RadioPreview />,
      },
      {
        name: "Date",
        slug: "date",
        preview: <AbstractPlaceholder label="Date picker" />,
      },
      {
        name: "Date Range",
        slug: "date-range",
        preview: <AbstractPlaceholder label="Date range picker" />,
      },
      {
        name: "Decimal",
        slug: "decimal",
        preview: <AbstractPlaceholder label="Decimal input" />,
      },
      {
        name: "Number",
        slug: "number",
        preview: <AbstractPlaceholder label="Number input" />,
      },
      {
        name: "Numeral Date",
        slug: "numeral-date",
        preview: <AbstractPlaceholder label="Numeral date input" />,
      },
      {
        name: "Password",
        slug: "password",
        preview: <AbstractPlaceholder label="Password input" />,
      },
      {
        name: "File Input",
        slug: "file-input",
        preview: <AbstractPlaceholder label="File input" />,
      },
      {
        name: "Grouped Character",
        slug: "grouped-character",
        preview: <AbstractPlaceholder label="Grouped character input" />,
      },
      {
        name: "Simple Color Picker",
        slug: "simple-color-picker",
        preview: <AbstractPlaceholder label="Color picker" />,
      },
      {
        name: "Advanced Color Picker",
        slug: "advanced-color-picker",
        preview: <AbstractPlaceholder label="Advanced color picker" />,
      },
      {
        name: "Time",
        slug: "time",
        preview: <AbstractPlaceholder label="Time input" />,
      },
    ],
  },
  {
    title: "Buttons & actions",
    description: "Interactive controls for triggering actions.",
    components: [
      {
        name: "Button",
        slug: "button",
        preview: (
          <Box display="flex" gap={2} flexWrap="wrap" justifyContent="center">
            <Button variantType="primary">Primary</Button>
            <Button variantType="secondary">Secondary</Button>
          </Box>
        ),
      },
      {
        name: "Button Bar",
        slug: "button-bar",
        preview: (
          <ButtonBar>
            <Button>Save</Button>
            <Button>Cancel</Button>
          </ButtonBar>
        ),
      },
      {
        name: "Button Minor",
        slug: "button-minor",
        preview: <Button variantType="tertiary">Minor action</Button>,
      },
      {
        name: "Button Toggle",
        slug: "button-toggle",
        preview: <ButtonTogglePreview />,
      },
      {
        name: "Icon Button",
        slug: "icon-button",
        preview: (
          <IconButton aria-label="Add" onClick={() => {}}>
            <Icon type="add" />
          </IconButton>
        ),
      },
      {
        name: "Multi Action Button",
        slug: "multi-action-button",
        preview: (
          <MultiActionButton text="Actions">
            <Button>Edit</Button>
            <Button>Delete</Button>
          </MultiActionButton>
        ),
      },
      {
        name: "Split Button",
        slug: "split-button",
        preview: (
          <SplitButton text="Save">
            <Button>Save and close</Button>
            <Button>Save draft</Button>
          </SplitButton>
        ),
      },
    ],
  },
  {
    title: "Layout",
    description: "Structural components for arranging and grouping content.",
    components: [
      {
        name: "Card",
        slug: "card",
        preview: (
          <Card>
            <Typography variant="p" as="p">
              Card content
            </Typography>
            <CardFooter>Footer</CardFooter>
          </Card>
        ),
      },
      {
        name: "Pod",
        slug: "pod",
        preview: (
          <Tile>
            <TileContent>Pod title — Pod content</TileContent>
          </Tile>
        ),
      },
      {
        name: "Tile",
        slug: "tile",
        preview: (
          <Tile>
            <TileContent>Tile content</TileContent>
          </Tile>
        ),
      },
      {
        name: "Heading",
        slug: "heading",
        preview: (
          <Box display="flex" flexDirection="column" gap={1}>
            <Typography variant="h1">Page title</Typography>
            <Typography variant="h2">Subheader text</Typography>
          </Box>
        ),
      },
      {
        name: "Hr",
        slug: "hr",
        preview: (
          <Box width="100%">
            <Typography variant="p" as="p">
              Above the line
            </Typography>
            <Hr />
            <Typography variant="p" as="p">
              Below the line
            </Typography>
          </Box>
        ),
      },
      {
        name: "Dismissible Box",
        slug: "dismissible-box",
        preview: <DismissibleBoxPreview />,
      },
      {
        name: "Definition List",
        slug: "definition-list",
        preview: (
          <Dl>
            <Dt>Name</Dt>
            <Dd>Jane Smith</Dd>
            <Dt>Role</Dt>
            <Dd>Designer</Dd>
          </Dl>
        ),
      },
      {
        name: "Box",
        slug: "box",
        preview: (
          <div className="preview-box-demo">
            <Typography variant="p" as="p">
              Box content
            </Typography>
          </div>
        ),
      },
      {
        name: "Fieldset",
        slug: "fieldset",
        preview: <AbstractPlaceholder label="Fieldset / form group" />,
      },
      {
        name: "Form",
        slug: "form",
        preview: <AbstractPlaceholder label="Form wrapper" />,
      },
      {
        name: "Grid",
        slug: "grid",
        preview: <AbstractPlaceholder label="Grid layout" />,
      },
      {
        name: "Inline Inputs",
        slug: "inline-inputs",
        preview: <AbstractPlaceholder label="Inline inputs" />,
      },
      {
        name: "Settings Row",
        slug: "settings-row",
        preview: <AbstractPlaceholder label="Settings row" />,
      },
    ],
  },
  {
    title: "Navigation",
    description: "Components that help users move through content and pages.",
    components: [
      {
        name: "Accordion",
        slug: "accordion",
        preview: <AccordionPreview />,
      },
      {
        name: "Breadcrumbs",
        slug: "breadcrumbs",
        preview: (
          <Breadcrumbs>
            <Crumb href="#">Home</Crumb>
            <Crumb href="#">Section</Crumb>
            <Crumb href="#" isCurrent>
              Page
            </Crumb>
          </Breadcrumbs>
        ),
      },
      {
        name: "Tabs",
        slug: "tabs",
        preview: <TabsPreview />,
      },
      {
        name: "Link",
        slug: "link",
        preview: (
          <Box display="flex" flexDirection="column" gap={1}>
            <Link href="#">Internal link</Link>
            <Link href="#" target="_blank">
              External link ↗
            </Link>
          </Box>
        ),
      },
      {
        name: "Pager",
        slug: "pager",
        preview: <PagerPreview />,
      },
      {
        name: "Progress Tracker",
        slug: "progress-tracker",
        preview: (
          <Box width="100%">
            <ProgressTracker progress={60} length="100%" size="medium" />
          </Box>
        ),
      },
      {
        name: "Step Sequence",
        slug: "step-sequence",
        preview: (
          <StepSequence orientation="horizontal">
            <StepSequenceItem
              aria-label="Step 1"
              hiddenCompleteLabel="Complete"
              hiddenCurrentLabel="Current"
              indicator="1"
              status="complete"
            >
              Step 1
            </StepSequenceItem>
            <StepSequenceItem
              aria-label="Step 2"
              hiddenCompleteLabel="Complete"
              hiddenCurrentLabel="Current"
              indicator="2"
              status="current"
            >
              Step 2
            </StepSequenceItem>
            <StepSequenceItem
              aria-label="Step 3"
              hiddenCompleteLabel="Complete"
              hiddenCurrentLabel="Current"
              indicator="3"
              status="incomplete"
            >
              Step 3
            </StepSequenceItem>
          </StepSequence>
        ),
      },
      {
        name: "Anchor Navigation",
        slug: "anchor-navigation",
        preview: <AbstractPlaceholder label="Anchor navigation" />,
      },
      {
        name: "Menu",
        slug: "menu",
        preview: <AbstractPlaceholder label="Horizontal menu" />,
      },
      {
        name: "Navigation Bar",
        slug: "navigation-bar",
        preview: <AbstractPlaceholder label="Navigation bar" />,
      },
      {
        name: "Pages",
        slug: "pages",
        preview: <AbstractPlaceholder label="Page carousel" />,
      },
      {
        name: "Step Flow",
        slug: "step-flow",
        preview: <AbstractPlaceholder label="Step flow" />,
      },
      {
        name: "Vertical Menu",
        slug: "vertical-menu",
        preview: <AbstractPlaceholder label="Vertical nav menu" />,
      },
    ],
  },
  {
    title: "Feedback & status",
    description: "Components for communicating system state and user feedback.",
    components: [
      {
        name: "Badge",
        slug: "badge",
        preview: (
          <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
            <Badge counter={5}>
              <Button>Notifications</Button>
            </Badge>
          </Box>
        ),
      },
      {
        name: "Pill",
        slug: "pill",
        preview: (
          <Box display="flex" gap={1} flexWrap="wrap">
            <Pill pillRole="status">Active</Pill>
            <Pill pillRole="status" colorVariant="warning">
              Warning
            </Pill>
            <Pill pillRole="status" colorVariant="negative">
              Error
            </Pill>
          </Box>
        ),
      },
      {
        name: "Message",
        slug: "message",
        preview: (
          <Message variant="info" title="Info message">
            This is an informational message.
          </Message>
        ),
      },
      {
        name: "Loader",
        slug: "loader",
        preview: (
          <Box display="flex" gap={4} alignItems="center" flexWrap="wrap">
            <Loader />
            <Loader loaderType="ring" />
            <Loader loaderType="star" />
          </Box>
        ),
      },
      {
        name: "Alert",
        slug: "alert",
        preview: <AbstractPlaceholder label="Alert dialog (modal)" />,
      },
      {
        name: "Note",
        slug: "note",
        preview: <AbstractPlaceholder label="Note / comment" />,
      },
      {
        name: "Preview",
        slug: "preview",
        preview: <AbstractPlaceholder label="Content preview skeleton" />,
      },
      {
        name: "Toast",
        slug: "toast",
        preview: <AbstractPlaceholder label="Toast notification" />,
      },
    ],
  },
  {
    title: "Overlays",
    description: "Dialogs, drawers and floating layers.",
    components: [
      {
        name: "Dialog",
        slug: "dialog",
        preview: <DialogPreview />,
      },
      {
        name: "Drawer",
        slug: "drawer",
        preview: <DrawerPreview />,
      },
      {
        name: "Action Popover",
        slug: "action-popover",
        preview: (
          <ActionPopover>
            <ActionPopoverItem onClick={() => {}}>Edit</ActionPopoverItem>
            <ActionPopoverItem onClick={() => {}}>Delete</ActionPopoverItem>
          </ActionPopover>
        ),
      },
      {
        name: "Confirm",
        slug: "confirm",
        preview: <AbstractPlaceholder label="Confirm dialog" />,
      },
      {
        name: "Dialog Full Screen",
        slug: "dialog-full-screen",
        preview: <AbstractPlaceholder label="Full-screen dialog" />,
      },
      {
        name: "Modal",
        slug: "modal",
        preview: <AbstractPlaceholder label="Modal base" />,
      },
      {
        name: "Popover Container",
        slug: "popover-container",
        preview: <AbstractPlaceholder label="Popover container" />,
      },
      {
        name: "Portal",
        slug: "portal",
        preview: <AbstractPlaceholder label="Portal (DOM teleport)" />,
      },
      {
        name: "Sidebar",
        slug: "sidebar",
        preview: <AbstractPlaceholder label="Sidebar overlay" />,
      },
    ],
  },
  {
    title: "Data display",
    description: "Components for presenting structured or tabular data.",
    components: [
      {
        name: "Flat Table",
        slug: "flat-table",
        preview: (
          <FlatTable>
            <FlatTableHead>
              <FlatTableRow>
                <FlatTableHeader>Name</FlatTableHeader>
                <FlatTableHeader>Role</FlatTableHeader>
              </FlatTableRow>
            </FlatTableHead>
            <FlatTableBody>
              <FlatTableRow>
                <FlatTableCell>Jane Smith</FlatTableCell>
                <FlatTableCell>Designer</FlatTableCell>
              </FlatTableRow>
              <FlatTableRow>
                <FlatTableCell>John Doe</FlatTableCell>
                <FlatTableCell>Engineer</FlatTableCell>
              </FlatTableRow>
            </FlatTableBody>
          </FlatTable>
        ),
      },
      {
        name: "Portrait",
        slug: "portrait",
        preview: (
          <Box display="flex" gap={2} justifyContent="center">
            <Portrait initials="AB" size="ML" />
            <Portrait initials="CD" size="ML" darkBackground />
          </Box>
        ),
      },
      {
        name: "Profile",
        slug: "profile",
        preview: (
          <Profile
            name="Jane Smith"
            email="jane@example.com"
            initials="JS"
          />
        ),
      },
      {
        name: "Batch Selection",
        slug: "batch-selection",
        preview: <AbstractPlaceholder label="Batch selection" />,
      },
      {
        name: "Draggable",
        slug: "draggable",
        preview: <AbstractPlaceholder label="Drag and drop" />,
      },
      {
        name: "Duelling Picklist",
        slug: "duelling-picklist",
        preview: <AbstractPlaceholder label="Duelling picklist" />,
      },
      {
        name: "Image",
        slug: "image",
        preview: <AbstractPlaceholder label="Image component" />,
      },
      {
        name: "Link Preview",
        slug: "link-preview",
        preview: <AbstractPlaceholder label="Link preview card" />,
      },
    ],
  },
  {
    title: "Utility",
    description: "Foundational and system-level components.",
    components: [
      {
        name: "Icon",
        slug: "icon",
        preview: (
          <Box display="flex" gap={2} flexWrap="wrap" justifyContent="center">
            <Icon type="add" fontSize="large" />
            <Icon type="edit" fontSize="large" />
            <Icon type="delete" fontSize="large" />
            <Icon type="search" fontSize="large" />
            <Icon type="settings" fontSize="large" />
            <Icon type="home" fontSize="large" />
          </Box>
        ),
      },
      {
        name: "Help",
        slug: "help",
        preview: (
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="p" as="span">
              Need help?
            </Typography>
            <Help>This is some helpful information about the feature.</Help>
          </Box>
        ),
      },
      {
        name: "Typography",
        slug: "typography",
        preview: (
          <Box display="flex" flexDirection="column" gap={1}>
            <Typography variant="h2" as="h2">
              Heading
            </Typography>
            <Typography variant="p" as="p">
              Body text
            </Typography>
            <Typography variant="small" as="span">
              Small label
            </Typography>
          </Box>
        ),
      },
      {
        name: "Carbon Provider",
        slug: "carbon-provider",
        preview: (
          <AbstractPlaceholder label="Theme + token provider" />
        ),
      },
      {
        name: "I18n Provider",
        slug: "i18n-provider",
        preview: <AbstractPlaceholder label="i18n / locale provider" />,
      },
      {
        name: "Text Editor",
        slug: "text-editor",
        preview: <AbstractPlaceholder label="Rich text editor" />,
      },
      {
        name: "Tokens Wrapper",
        slug: "tokens-wrapper",
        preview: <AbstractPlaceholder label="Design token wrapper" />,
      },
    ],
  },
];

// ─── Group section ────────────────────────────────────────────────────────────

function ComponentGroup({ group }: { group: GroupEntry }) {
  return (
    <Box className="componentGroup">
      <Typography variant="h3" as="h2" fontWeight="bold">
        {group.title}
      </Typography>
      <Typography variant="p" as="p" className="componentGroupDesc">
        {group.description}
      </Typography>
      <div className="componentGrid">
        {group.components.map((comp) => (
          <ComponentCard key={comp.slug} comp={comp} />
        ))}
      </div>
    </Box>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CarbonComponentsPage() {
  return (
    <Box className="pageContent">
      <Box className="pageIntro">
        <Typography variant="h1" as="h1">
          Carbon components
        </Typography>
        <Typography variant="p" as="p">
          Every component available in <code>carbon-react</code>, grouped by
          category — with live previews.
          <br />
          Click <strong>Docs ↗</strong> on any card to open its full Storybook
          documentation on{" "}
          <a href="https://carbon.sage.com" target="_blank" rel="noreferrer">
            carbon.sage.com
          </a>
          .
        </Typography>
      </Box>

      {GROUPS.map((group) => (
        <ComponentGroup key={group.title} group={group} />
      ))}
    </Box>
  );
}
