import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// Schedule dialog: a datetime-local field in the Dialog, named by the browser's own time zone, a
// line that says the chosen time in the family's words, and a confirm that sends it as an ISO
// time. A past time is refused beside the field; Cancel and Esc send nothing.
import { useEffect, useId, useState } from "react";
import { Button } from "../button/button.react.js";
import { Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "../dialog/dialog.react.js";
import { Field } from "../field/field.react.js";
import { toDateTimeLocal } from "../field/field.js";
import { Time } from "../time/time.react.js";
import { PAST_TIME, checkSchedule } from "./schedule-dialog.js";
import { useBrowserZone } from "../hooks/hooks.react.js";
export function ScheduleDialog({ open, onClose, returnTo, onSchedule, title, description, current = null, label = "Publish at", confirm = "Schedule", lead = "Goes live", }) {
    const titleId = `${useId()}-title`;
    // The input's value: `current` on the browser's wall clock (the runtime's zone before hydration).
    const startValue = () => current
        ? toDateTimeLocal(new Date(current), Intl.DateTimeFormat().resolvedOptions().timeZone)
        : "";
    const [value, setValue] = useState(startValue);
    // "Past" is measured when the time is chosen, not on every render.
    const [chosenAt, setChosenAt] = useState(() => Date.now());
    // The dialog stays mounted while closed: each opening starts again from `current`, which may be
    // another item's, and measures "past" from then.
    useEffect(() => {
        if (!open)
            return;
        // oxlint-disable-next-line react/set-state-in-effect -- the dialog stays mounted while closed: each opening starts over
        setValue(startValue());
        setChosenAt(Date.now());
        // oxlint-disable-next-line react/exhaustive-deps -- only an opening resets it; `current` is read as it is then
    }, [open]);
    const [busy, setBusy] = useState(false);
    const zone = useBrowserZone(null);
    const { at, problem } = checkSchedule(value, chosenAt);
    const past = problem === PAST_TIME;
    const send = async () => {
        if (!at || problem)
            return;
        setBusy(true);
        try {
            await onSchedule(at.toISOString());
            onClose();
        }
        catch {
            // The app says why; the dialog keeps the time for another try.
        }
        finally {
            setBusy(false);
        }
    };
    return (_jsxs(Dialog, { open: open, onOpenChange: (o) => !o && onClose(), placement: "center", size: "sm", returnTo: returnTo, "aria-labelledby": titleId, busy: busy, children: [_jsxs(DialogHeader, { divider: true, children: [_jsx(DialogTitle, { id: titleId, children: title }), description ? _jsx(DialogDescription, { children: description }) : null] }), _jsxs(DialogBody, { children: [_jsx(Field, { label: label, required: true, help: zone ? `In your time zone, ${zone}.` : undefined, error: past ? PAST_TIME : undefined, children: _jsx("input", { className: "cap-input", type: "datetime-local", value: value, onChange: (e) => {
                                setValue(e.target.value);
                                setChosenAt(Date.now());
                            } }) }), _jsx("p", { className: "cap-schedule-dialog-lead", role: "status", children: at && !problem ? (_jsxs(_Fragment, { children: [lead, " ", _jsx(Time, { at: at, format: "exact" }), "."] })) : null })] }), _jsxs(DialogFooter, { align: "between", children: [_jsx(DialogClose, { part: "cancel", children: "Cancel" }), _jsx(Button, { variant: "primary", pending: busy, 
                        // Why it is refused is said once, under the field (a past time) or by its Required (no
                        // time yet); the button's own reason is its description.
                        disabledReason: problem ?? undefined, onClick: () => void send(), children: confirm })] })] }));
}
