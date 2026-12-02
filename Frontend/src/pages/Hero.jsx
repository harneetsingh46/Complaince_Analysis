import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import CorporateFareIcon from "@mui/icons-material/CorporateFare";
import GavelIcon from "@mui/icons-material/Gavel";
import AssessmentIcon from "@mui/icons-material/Assessment";

const FEATURES = [
  {
    icon: <CorporateFareIcon color="primary" />,
    title: "Organizations & Products",
    description:
      "Register companies, manage regulatory identifiers, and catalog medical devices, drugs, software, and AI systems.",
  },
  {
    icon: <GavelIcon color="primary" />,
    title: "Regulatory Frameworks",
    description:
      "Define compliance frameworks, mandatory controls, and risk levels across regions and industries.",
  },
  {
    icon: <AssessmentIcon color="primary" />,
    title: "Compliance Reports",
    description:
      "Track product compliance scores, review statuses, and risk categories from a single dashboard.",
  },
];

const Hero = () => {
  return (
    <Box
      sx={{
        py: { xs: 5, md: 8 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Stack spacing={3} alignItems="center" textAlign="center" sx={{ maxWidth: 720, mx: "auto" }}>
        <Chip
          icon={<VerifiedUserIcon />}
          label="Regulatory Compliance Platform"
          color="primary"
          variant="outlined"
        />
        <Typography variant="h3" component="h1" fontWeight={700} sx={{ fontSize: { xs: "2rem", sm: "2.75rem" } }}>
          Manage product compliance with clarity
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 580 }}>
          Organize companies, submit regulatory product dossiers, maintain compliance frameworks, and monitor readiness scores in one workspace.
        </Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ width: { xs: "100%", sm: "auto" }, pt: 1 }}>
          <Button component={RouterLink} to="/signup" variant="contained" size="large">
            Get started
          </Button>
          <Button component={RouterLink} to="/signin" variant="outlined" size="large">
            Sign in
          </Button>
        </Stack>
      </Stack>

      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          mt: { xs: 5, md: 7 },
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
        }}
      >
        {FEATURES.map((feature) => (
          <Card key={feature.title} variant="outlined" sx={{ height: "100%" }}>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={1.5}>
                <Box>{feature.icon}</Box>
                <Typography variant="h6" fontWeight={600}>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feature.description}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};

export default Hero;
