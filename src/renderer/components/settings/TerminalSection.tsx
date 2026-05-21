import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Checkbox } from "../ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
} from "../ui/select";
import { SettingsPanel, settingsPanelStyles as ps } from "./SettingsPanel";

interface TerminalSectionProps {
  showWindowsShell: boolean;
  labels: {
    fontSize: string;
    scrollback: string;
    fontFamily: string;
    cursorStyle: string;
    cursorBlock: string;
    cursorUnderline: string;
    cursorBar: string;
    cursorBlink: string;
    terminalType: string;
    windowsShell: string;
    save: string;
  };
  fontSize: number;
  scrollback: number;
  fontFamily: string;
  cursorStyle: "block" | "underline" | "bar";
  cursorBlink: boolean;
  terminalType: string;
  windowsShell: "powershell" | "cmd" | "wsl";
  /** Available Windows shells detected on the system */
  availableWindowsShells?: { value: string; label: string }[];
  onFontSizeChange: (value: number) => void;
  onScrollbackChange: (value: number) => void;
  onFontFamilyChange: (value: string) => void;
  onCursorStyleChange: (value: "block" | "underline" | "bar") => void;
  onCursorBlinkChange: (value: boolean) => void;
  onTerminalTypeChange: (value: string) => void;
  onWindowsShellChange: (value: "powershell" | "cmd" | "wsl") => void;
  onSave: () => void;
}

export function TerminalSection({
  showWindowsShell,
  labels,
  fontSize,
  scrollback,
  fontFamily,
  cursorStyle,
  cursorBlink,
  terminalType,
  windowsShell,
  availableWindowsShells,
  onFontSizeChange,
  onScrollbackChange,
  onFontFamilyChange,
  onCursorStyleChange,
  onCursorBlinkChange,
  onTerminalTypeChange,
  onWindowsShellChange,
  onSave,
}: TerminalSectionProps) {
  return (
    <SettingsPanel
      footer={
        <Button type="button" onClick={onSave}>
          {labels.save}
        </Button>
      }
    >
      <div className={ps.formStack}>
        <div className={ps.formGrid}>
          <div className={ps.field}>
            <Label htmlFor="term-font">{labels.fontSize}</Label>
            <Input
              id="term-font"
              type="number"
              min={10}
              max={32}
              value={fontSize}
              onChange={(event) =>
                onFontSizeChange(Number(event.target.value) || 14)
              }
            />
          </div>
          <div className={ps.field}>
            <Label htmlFor="term-scroll">{labels.scrollback}</Label>
            <Input
              id="term-scroll"
              type="number"
              min={1000}
              max={500000}
              step={1000}
              value={scrollback}
              onChange={(event) =>
                onScrollbackChange(Number(event.target.value) || 5000)
              }
            />
          </div>
        </div>

        <div className={ps.fieldFull}>
          <Label htmlFor="term-ff">{labels.fontFamily}</Label>
          <Input
            id="term-ff"
            value={fontFamily}
            onChange={(event) => onFontFamilyChange(event.target.value)}
          />
        </div>

        <div className={ps.field}>
          <Label htmlFor="term-cursor">{labels.cursorStyle}</Label>
          <Select
            value={cursorStyle}
            onValueChange={(value) =>
              value &&
              onCursorStyleChange(value as "block" | "underline" | "bar")
            }
          >
            <SelectTrigger id="term-cursor" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="block">{labels.cursorBlock}</SelectItem>
                <SelectItem value="underline">
                  {labels.cursorUnderline}
                </SelectItem>
                <SelectItem value="bar">{labels.cursorBar}</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className={ps.field}>
          <Label htmlFor="term-type">{labels.terminalType}</Label>
          <Select
            value={terminalType}
            onValueChange={(value) => value && onTerminalTypeChange(value)}
          >
            <SelectTrigger id="term-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="xterm-256color">xterm-256color</SelectItem>
                <SelectItem value="xterm">xterm</SelectItem>
                <SelectItem value="xterm-color">xterm-color</SelectItem>
                <SelectItem value="vt100">vt100</SelectItem>
                <SelectItem value="linux">linux</SelectItem>
                <SelectItem value="ansi">ansi</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {showWindowsShell ? (
          <div className={ps.field}>
            <Label htmlFor="term-shell">{labels.windowsShell}</Label>
            <Select
              value={windowsShell}
              onValueChange={(value) =>
                value &&
                onWindowsShellChange(value as "powershell" | "cmd" | "wsl")
              }
            >
              <SelectTrigger id="term-shell" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {(availableWindowsShells && availableWindowsShells.length > 0
                    ? availableWindowsShells
                    : [
                        { value: "powershell", label: "PowerShell" },
                        { value: "cmd", label: "cmd" },
                        { value: "wsl", label: "WSL" },
                      ]
                  ).map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        ) : null}

        <div className={ps.checkboxRow}>
          <Checkbox
            id="term-cursor-blink"
            checked={cursorBlink}
            onCheckedChange={(checked) => onCursorBlinkChange(!!checked)}
          />
          <Label htmlFor="term-cursor-blink">{labels.cursorBlink}</Label>
        </div>
      </div>
    </SettingsPanel>
  );
}
