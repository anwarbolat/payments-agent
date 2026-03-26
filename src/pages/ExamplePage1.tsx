import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";

export default function ExamplePage1() {
  return (
    <Box className="pageContent">
      <Typography variant="h1" as="h1">
        Example page 1
      </Typography>
      <Typography variant="p" as="p">
        This is a blank starter page. Use it as a clean canvas for prototyping
        with Carbon components.
      </Typography>
    </Box>
  );
}

