import Box from "carbon-react/lib/components/box";
import Link from "carbon-react/lib/components/link";
import Typography from "carbon-react/lib/components/typography";
import type { CompaniesHouseCompanyProfile } from "../../data/companiesHouseData";

type CopilotCompanyProfileCardProps = {
  profile: CompaniesHouseCompanyProfile;
};

export function CopilotCompanyProfileCard({
  profile,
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
          <Typography
            variant="small"
            margin={0}
            className="sage-copilot-company-profile__source"
          >
            Companies House · Official UK register
          </Typography>
        </Box>
        <Link
          className="sage-copilot-company-profile__record-link"
          href={profile.source.url}
          target="_blank"
          rel="noreferrer"
          underline="always"
          ariaLabel={`${profile.source.label} (opens in a new tab)`}
        >
          {profile.source.label}
        </Link>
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
