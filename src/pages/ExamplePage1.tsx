import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import { exampleInvoiceLines } from "../data/exampleInvoiceLines";

function formatGbp(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);
}

export default function ExamplePage1() {
  const linesTotal = exampleInvoiceLines.reduce(
    (sum, line) => sum + line.quantity * line.unitAmountGbp,
    0
  );

  return (
    <Box className="pageContent">
      <Typography variant="h1" as="h1">
        Example page 1
      </Typography>
      <Typography variant="p" as="p">
        This is a blank starter page. Use it as a clean canvas for prototyping
        with Carbon components.
      </Typography>

      <Box mt="24px">
        <Typography variant="h2" as="h2" fontWeight="bold">
          Sample shared mock data
        </Typography>
        <Typography variant="p" as="p">
          The lines below are imported from{" "}
          <Typography variant="span" as="span" fontWeight="bold">
            src/data/exampleInvoiceLines.ts
          </Typography>{" "}
          so you can keep UI and data separate as a prototype grows.
        </Typography>

        <Box
          as="ul"
          mt="16px"
          pl="20px"
          display="flex"
          flexDirection="column"
          gap="12px"
        >
          {exampleInvoiceLines.map((line) => {
            const lineTotal = line.quantity * line.unitAmountGbp;
            return (
              <Box as="li" key={line.id}>
                <Typography variant="p" as="p">
                  {line.description}
                </Typography>
                <Typography variant="p" as="p">
                  {line.quantity} × {formatGbp(line.unitAmountGbp)} ={" "}
                  <Box as="span" className="numericValue">
                    {formatGbp(lineTotal)}
                  </Box>
                </Typography>
              </Box>
            );
          })}
        </Box>

        <Typography variant="p" as="p" mt="16px" fontWeight="bold">
          Invoice lines total:{" "}
          <Box as="span" className="numericValue">
            {formatGbp(linesTotal)}
          </Box>
        </Typography>
      </Box>
    </Box>
  );
}
