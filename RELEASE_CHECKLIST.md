# MONSTER CIRCUIT — RC acceptance checklist

Target: beta 1.4.9 or later. Do not declare release ready until all mandatory gates pass on the same release commit.

## Automated gates
- [ ] Game smoke, quality, balance-pilot, performance and deploy pass.
- [ ] Windows package version matches in-game version; installer and portable build succeed.
- [ ] Fast simulator source parity on release commit; normal/hard 10,000 independent strategic seeds each. Target floor 49 approximately 30%/10%; hard final 1–3%.
- [ ] Save migration from beta 1.4.8; corrupt primary recovery and difficulty isolation.

## Manual Windows acceptance
- [ ] Install, launch offline, start both difficulties, keyboard/mouse, fullscreen, audio, quit and resume.
- [ ] Complete a legitimate 50-floor run; verify checkpoints, exchanges, events, trials, final boss, clear and records. Record seed if available, screenshots and defects. A hard clear may require multiple testers; do not substitute simulated completion for manual coverage.
- [ ] Test 1280x720 and 1920x1080; verify no clipped controls or text.
- [ ] Upgrade/reinstall and confirm saves survive; uninstall behavior documented.

## Commercial release gates
- [ ] Verify provenance and commercial permissions for all images/audio and bundled dependencies; complete credits and license notices.
- [ ] Steam App ID, SDK integration, achievements and actual Steam client testing; decide cloud save support and disclose limitations.
- [ ] Capture real gameplay screenshots and trailer; prepare store copy, capsule assets, AI disclosure and content survey.
- [ ] No unresolved critical defects; release commit and downloadable build recorded.

## Defect log
Record build, OS, steps, expected/actual behavior, severity, evidence and retest outcome. Automated simulation is not a substitute for human usability or commercial rights clearance.
