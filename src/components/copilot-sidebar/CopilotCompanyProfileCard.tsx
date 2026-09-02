import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import type {
  CompaniesHouseCompanyProfile,
  CompanyVerificationSource,
} from "../../data/companiesHouseData";
import { CopilotMessageSources } from "./CopilotMessageSources";

type CopilotCompanyProfileCardProps = {
  profile: CompaniesHouseCompanyProfile;
  messageSources?: CompanyVerificationSource[];
};

export function CopilotCompanyProfileCard({
  profile,
  messageSources,
}: CopilotCompanyProfileCardProps) {
  return (
    <Box
      className="sage-copilot-company-profile"
      borderRadius="borderRadius200"
      role="region"
      aria-label={`Companies House details for ${profile.name}`}
    >
      <Box className="sage-copilot-company-profile__header">
        <Box className="sage-copilot-company-profile__identity">
          <Typography
            variant="h3"
            as="h3"
            margin={0}
            className="sage-copilot-company-profile__name"
          >
            {profile.name}
          </Typography>
        </Box>
        {messageSources?.length ? (
          <Box className="sage-copilot-company-profile__header-aside">
            <CopilotMessageSources sources={messageSources} />
          </Box>
        ) : null}
      </Box>

      <dl className="sage-copilot-company-profile__details">
        <div>
          <dt>Company number</dt>
          <dd>{profile.number}</dd>
        </div>
        <div>
          <dt>Company status</dt>
          <dd>{profile.status}</dd>
        </div>
        <div className="sage-copilot-company-profile__wide-detail">
          <dt>Registered office address</dt>
          <dd>{profile.registeredOffice}</dd>
        </div>
        <div>
          <dt>Company type</dt>
          <dd>{profile.type}</dd>
        </div>
        <div>
          <dt>Incorporated date</dt>
          <dd>{profile.incorporated}</dd>
        </div>
        <div className="sage-copilot-company-profile__wide-detail">
          <dt>Active officers</dt>
          <dd>
            <ul className="sage-copilot-company-profile__officers">
              {profile.officers.map((officer) => (
                <li key={officer.name}>
                  <span>{officer.name}</span>
                  <small>Appointed {officer.appointed}</small>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </Box>
  );
}
