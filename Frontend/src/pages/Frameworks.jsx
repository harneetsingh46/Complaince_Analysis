import { useEffect, useState } from "react";
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Checkbox, Chip,
  CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel,
  IconButton, ListItemText, MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { createFramework, getFrameworks, errMsg } from "../ApiClient/api";
import { RISK_COLORS, formatRiskLevel } from "../utils/complianceLabels";

const emptyControl = {
  controlId: "", title: "", description: "", requirementText: "", mandatory: true, riskLevel: "medium", tags: "",
};
const emptyForm = {
  name: "", shortCode: "", description: "", authority: "", country: "", version: "1.0", industry: "", appliesTo: [],
};

const APPLIES_TO_OPTIONS = [
  { value: "company", label: "Company" },
  { value: "product", label: "Product" },
];

const FRAMEWORK_RISKS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const formatAppliesTo = (values = []) =>
  values
    .map((v) => APPLIES_TO_OPTIONS.find((opt) => opt.value === v)?.label || v)
    .join(", ");

const Frameworks = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [controls, setControls] = useState([{ ...emptyControl }]);
  const [saving, setSaving] = useState(false);

  const reload = async () => {
    try {
      setPageError("");
      setItems(await getFrameworks());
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
        const list = await getFrameworks();
        if (active) setItems(list);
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

  const set = (k) => (e) => {
    const val = e.target.value;
    setForm((f) => ({
      ...f,
      [k]: k === "appliesTo" ? (typeof val === "string" ? val.split(",") : val) : val,
    }));
  };

  const setControl = (i, k, v) =>
    setControls((c) => c.map((row, idx) => (idx === i ? { ...row, [k]: v } : row)));

  const submit = async (e) => {
    e.preventDefault();
    if (form.appliesTo.length === 0) {
      setFormError("Please select at least one option for \"Applies to\".");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await createFramework({
        ...form,
        shortCode: form.shortCode.toUpperCase(),
        controls: controls.map((c) => ({
          ...c,
          tags: c.tags.split(",").map((t) => t.trim()).filter(Boolean),
        })),
      });
      setOpen(false);
      setForm(emptyForm);
      setControls([{ ...emptyControl }]);
      await reload();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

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
        <Typography variant="h5" fontWeight={600}>Compliance frameworks</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpen}>
          Add framework
        </Button>
      </Stack>

      {pageError && <Alert severity="error" sx={{ mb: 2 }}>{pageError}</Alert>}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : items.length === 0 ? (
        <Typography color="text.secondary">No frameworks yet.</Typography>
      ) : (
        <Stack spacing={1.5}>
          {items.map((f) => {
            const controlCount = f.controls?.length || 0;
            const summaryMeta = [
              f.authority,
              f.country,
              `${controlCount} ${controlCount === 1 ? "control" : "controls"}`,
            ]
              .filter(Boolean)
              .join(" · ");
            const detailMeta = [
              f.appliesTo?.length ? `Applies to: ${formatAppliesTo(f.appliesTo)}` : null,
              f.industry ? `Industry: ${f.industry}` : null,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <Accordion
                key={f._id}
                variant="outlined"
                disableGutters
                sx={{ "&::before": { display: "none" }, borderRadius: 1 }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Typography fontWeight={600}>{f.name}</Typography>
                    <Chip size="small" label={f.shortCode} />
                    <Chip size="small" variant="outlined" label={`v${f.version}`} />
                    <Typography variant="body2" color="text.secondary">{summaryMeta}</Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  {f.description && <Typography variant="body2" mb={1}>{f.description}</Typography>}
                  {detailMeta && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      {detailMeta}
                    </Typography>
                  )}
                  <Stack spacing={1} mt={2}>
                    {f.controls?.map((c) => (
                      <Box key={c._id || c.controlId} sx={{ p: 1.5, border: 1, borderColor: "divider", borderRadius: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap mb={0.5}>
                          <Typography variant="subtitle2">{c.controlId} — {c.title}</Typography>
                          {c.riskLevel && (
                            <Chip
                              size="small"
                              color={RISK_COLORS[c.riskLevel] || "default"}
                              label={formatRiskLevel(c.riskLevel)}
                            />
                          )}
                          {c.mandatory && <Chip size="small" variant="outlined" label="Mandatory" />}
                        </Stack>
                        {(c.requirementText || c.description) && (
                          <Typography variant="body2" color="text.secondary">
                            {c.requirementText || c.description}
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Stack>
      )}

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
        <form onSubmit={submit}>
          <DialogTitle>Add framework</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              {formError && <Alert severity="error">{formError}</Alert>}
              <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                <TextField label="Name" size="small" required value={form.name} onChange={set("name")} />
                <TextField label="Short code" size="small" required value={form.shortCode} onChange={set("shortCode")} />
                <TextField label="Authority" size="small" required value={form.authority} onChange={set("authority")} />
                <TextField label="Country" size="small" required value={form.country} onChange={set("country")} />
                <TextField label="Version" size="small" required value={form.version} onChange={set("version")} />
                <TextField label="Industry" size="small" required value={form.industry} onChange={set("industry")} />
                <TextField
                  select
                  label="Applies to"
                  size="small"
                  required
                  value={form.appliesTo}
                  onChange={set("appliesTo")}
                  slotProps={{
                    select: {
                      multiple: true,
                      renderValue: (selected) => formatAppliesTo(selected),
                    },
                  }}
                >
                  {APPLIES_TO_OPTIONS.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      <Checkbox checked={form.appliesTo.includes(o.value)} />
                      <ListItemText primary={o.label} />
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
              <TextField label="Description" size="small" required multiline minRows={2} value={form.description} onChange={set("description")} />

              <Divider />
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="subtitle2">Controls</Typography>
                <Button size="small" onClick={() => setControls((c) => [...c, { ...emptyControl }])}>
                  Add control
                </Button>
              </Stack>
              {controls.map((c, i) => (
                <Box key={i} sx={{ p: 1.5, border: 1, borderColor: "divider", borderRadius: 1 }}>
                  <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", sm: "1fr 2fr 1fr" } }}>
                    <TextField label="Control ID" size="small" required value={c.controlId} onChange={(e) => setControl(i, "controlId", e.target.value)} />
                    <TextField label="Title" size="small" required value={c.title} onChange={(e) => setControl(i, "title", e.target.value)} />
                    <TextField select label="Risk" size="small" value={c.riskLevel} onChange={(e) => setControl(i, "riskLevel", e.target.value)}>
                      {FRAMEWORK_RISKS.map((r) => <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>)}
                    </TextField>
                  </Box>
                  <TextField label="Requirement text" size="small" fullWidth multiline minRows={2} sx={{ mt: 1.5 }} value={c.requirementText} onChange={(e) => setControl(i, "requirementText", e.target.value)} />
                  <TextField label="Description" size="small" fullWidth sx={{ mt: 1.5 }} value={c.description} onChange={(e) => setControl(i, "description", e.target.value)} />
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    alignItems={{ xs: "stretch", sm: "center" }}
                    spacing={1.5}
                    mt={1.5}
                  >
                    <TextField label="Tags (comma separated)" size="small" fullWidth value={c.tags} onChange={(e) => setControl(i, "tags", e.target.value)} />
                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                      <FormControlLabel
                        label="Mandatory"
                        control={<Checkbox checked={c.mandatory} onChange={(e) => setControl(i, "mandatory", e.target.checked)} />}
                      />
                      <IconButton
                        aria-label="Remove control"
                        disabled={controls.length === 1}
                        onClick={() => setControls((x) => x.filter((_, idx) => idx !== i))}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Stack>
                </Box>
              ))}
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

export default Frameworks;
