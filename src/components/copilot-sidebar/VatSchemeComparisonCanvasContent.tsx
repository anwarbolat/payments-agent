import { IconInfoCircle } from "@tabler/icons-react";
import { Accordion } from "carbon-react/lib/components/accordion";
import Box from "carbon-react/lib/components/box";
import Divider from "carbon-react/lib/components/divider";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
  FlatTableRowHeader,
} from "carbon-react/lib/components/flat-table";
import Typography from "carbon-react/lib/components/typography";
import type { VatSchemeComparisonDocument } from "../../data/vatSchemeData";
import ShellIcon from "../product-shell/ShellIcon";

export function VatSchemeComparisonCanvasContent({
  comparison,
}: {
  comparison: VatSchemeComparisonDocument;
}) {
  return (
    <article
      className="sage-copilot-vat-canvas__content sage-copilot-vat-scheme-comparison"
      aria-label="VAT scheme comparison"
    >
      <Typography
        className="sage-copilot-vat-canvas__intro"
        variant="small"
        as="p"
        margin={0}
      >
        Review the key differences before deciding what is right for your business.
      </Typography>

      <Box as="header" className="sage-copilot-vat-scheme-comparison__hero">
        <Box>
          <Typography
            className="sage-copilot-vat-scheme-comparison__title"
            variant="h3"
            as="h3"
            margin={0}
          >
            {comparison.title}
          </Typography>
          <Typography variant="small" as="p" margin={0} className="sage-copilot-vat-scheme-comparison__muted">
            Copilot compared your recent VAT activity and found a scheme that could better suit
            the way your customers pay.
          </Typography>
        </Box>
        <Box className="sage-copilot-vat-scheme-comparison__saving" aria-label={comparison.summaryLabel}>
          <Typography variant="small" as="p" margin={0}>{comparison.summaryLabel}</Typography>
          <Typography variant="h2" as="p" margin={0}>{comparison.annualSaving}</Typography>
          <Typography variant="small" as="p" margin={0}>{comparison.estimate}</Typography>
        </Box>
      </Box>

      <Divider type="horizontal" variant="typical" />

      <Box as="section" aria-labelledby="vat-scheme-comparison-heading">
        <Typography
          id="vat-scheme-comparison-heading"
          className="sage-copilot-vat-scheme-comparison__section-title"
          variant="h3"
          as="h4"
          margin={0}
        >
          Compare your options
        </Typography>

        <Box className="sage-copilot-vat-scheme-comparison__table-wrap">
          <FlatTable caption="VAT scheme comparison" colorTheme="transparent-base" size="medium" overflowX="auto">
            <FlatTableHead>
              <FlatTableRow>
                <FlatTableHeader>Feature</FlatTableHeader>
                <FlatTableHeader>
                  <strong>{comparison.currentScheme.name}</strong>
                  <span>{comparison.currentScheme.label}</span>
                </FlatTableHeader>
                <FlatTableHeader>
                  <strong>{comparison.recommendedScheme.name}</strong>
                  <span className="sage-copilot-vat-scheme-comparison__recommended-label">
                    {comparison.recommendedScheme.label}
                  </span>
                </FlatTableHeader>
              </FlatTableRow>
            </FlatTableHead>
            <FlatTableBody>
              {comparison.rows.map((row) => (
                <FlatTableRow key={row.label}>
                  <FlatTableRowHeader>{row.label}</FlatTableRowHeader>
                  <FlatTableCell>{row.current}</FlatTableCell>
                  <FlatTableCell>
                    <span className="sage-copilot-vat-scheme-comparison__recommended-value">
                      {row.recommended}
                    </span>
                  </FlatTableCell>
                </FlatTableRow>
              ))}
            </FlatTableBody>
          </FlatTable>
        </Box>

        <Box className="sage-copilot-vat-scheme-comparison__summary-note">
          <ShellIcon icon={IconInfoCircle} size={18} />
          <Typography variant="small" as="p" margin={0}>
            This is an estimate and can change with your sales and purchases.
          </Typography>
        </Box>
      </Box>

      <Divider type="horizontal" variant="typical" />

      <Box as="section" className="sage-copilot-vat-scheme-comparison__details" aria-label="More about this recommendation">
        <Typography
          className="sage-copilot-vat-scheme-comparison__section-title"
          variant="h3"
          as="h4"
          margin={0}
        >
          More about this recommendation
        </Typography>
        {comparison.details.map((detail) => (
          <Accordion key={detail.id} title={detail.title} variant="simple" size="small" borders="none">
            <Typography variant="small" as="p" margin={0}>{detail.body}</Typography>
          </Accordion>
        ))}
      </Box>

      <Typography variant="small" as="p" margin={0} className="sage-copilot-vat-scheme-comparison__muted">
        {comparison.disclaimer}
      </Typography>
    </article>
  );
}
