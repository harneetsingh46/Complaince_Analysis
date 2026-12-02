import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, Link, Stack, TextField, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { createCompany, getCompanies, errMsg } from "../ApiClient/api";

const empty = {
  legalName: "", dbaName: "", phoneNumber: "", website: "",
  address: { street: "", city: "", state: "", zip: "", country: "" },
  primaryContact: { name: "", email: "" },
  identifiers: { cin: "", gstin: "", pan: "", cdsco: "", fdafei: "", dunNumber: "" },
};

const IDENTIFIER_LABELS = {
  cin: "CIN",
  gstin: "GSTIN",
  pan: "PAN",
  cdsco: "CDSCO",
  fdafei: "FDA FEI",
  dunNumber: "D-U-N-S",
};

const normalizeUrl = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

const Organization = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const reload = async () => {
    try {
      setPageError("");
      setCompanies(await getCompanies());
    } catch (e) {
      setPageError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await getCompanies();
        if (active) setCompanies(list);
      } catch (e) {
        if (active) setPageError(errMsg(e));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleOpen = () => {
    setFormError("");
    setOpen(true);
  };

  const handleClose = () => {
    setFormError("");
    setOpen(false);
  };

  const set = (key, value, group) =>
    setForm((f) => (group ? { ...f, [group]: { ...f[group], [key]: value } } : { ...f, [key]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await createCompany(form);
      setOpen(false);
      setForm(empty);
      await reload();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const field = (label, key, group, props = {}) => (
    <TextField
      label={label} size="small" fullWidth
      value={group ? form[group][key] : form[key]}
      onChange={(e) => set(key, e.target.value, group)}
      {...props}
    />
  );

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={1.5}
        mb={2.5}
      >
        <Typography variant="h5" fontWeight={600}>Organizations</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpen}>
          Add organization
        </Button>
      </Stack>

      {pageError && <Alert severity="error" sx={{ mb: 2 }}>{pageError}</Alert>}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : companies.length === 0 ? (
        <Typography color="text.secondary">No organizations yet. Add your first one.</Typography>
      ) : (
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {companies.map((c) => {
            const location = [c.address?.city, c.address?.state, c.address?.country].filter(Boolean).join(", ");
            const contact = [c.primaryContact?.name, c.primaryContact?.email].filter(Boolean).join(" · ");
            const identifiers = Object.entries(IDENTIFIER_LABELS)
              .map(([key, label]) => [label, c.identifiers?.[key]])
              .filter(([, val]) => Boolean(val));

            return (
              <Card key={c._id} variant="outlined" sx={{ height: "100%" }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={600}>{c.dbaName}</Typography>
                  <Typography variant="body2" color="text.secondary">{c.legalName}</Typography>
                  <Stack spacing={0.5} mt={1.5}>
                    {location && <Typography variant="body2">{location}</Typography>}
                    {contact && <Typography variant="body2">{contact}</Typography>}
                    {c.phoneNumber && <Typography variant="body2">{c.phoneNumber}</Typography>}
                    {c.website && (
                      <Link
                        href={normalizeUrl(c.website)}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="body2"
                        underline="hover"
                        sx={{ wordBreak: "break-all" }}
                      >
                        {c.website}
                      </Link>
                    )}
                  </Stack>
                  {identifiers.length > 0 && (
                    <Stack direction="row" spacing={0.75} mt={1.5} flexWrap="wrap" useFlexGap>
                      {identifiers.map(([label, val]) => (
                        <Chip key={label} size="small" variant="outlined" label={`${label}: ${val}`} />
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
        <form onSubmit={submit}>
          <DialogTitle>Add organization</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              {formError && <Alert severity="error">{formError}</Alert>}
              <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                {field("Legal name", "legalName", null, { required: true })}
                {field("DBA name", "dbaName", null, { required: true })}
                {field("Phone", "phoneNumber", null, { required: true, type: "tel" })}
                {field("Website", "website", null, { required: true, placeholder: "https://example.com" })}
              </Box>
              <Divider />
              <Typography variant="subtitle2">Address</Typography>
              <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                {field("Street", "street", "address")}
                {field("City", "city", "address")}
                {field("State", "state", "address")}
                {field("ZIP", "zip", "address")}
                {field("Country", "country", "address")}
              </Box>
              <Divider />
              <Typography variant="subtitle2">Primary contact</Typography>
              <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                {field("Name", "name", "primaryContact")}
                {field("Email", "email", "primaryContact", { type: "email" })}
              </Box>
              <Divider />
              <Typography variant="subtitle2">Identifiers (optional)</Typography>
              <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" } }}>
                {field("CIN", "cin", "identifiers")}
                {field("GSTIN", "gstin", "identifiers")}
                {field("PAN", "pan", "identifiers")}
                {field("CDSCO", "cdsco", "identifiers")}
                {field("FDA FEI", "fdafei", "identifiers")}
                {field("D-U-N-S", "dunNumber", "identifiers")}
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>{saving ? "Saving..." : "Create"}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Organization;
