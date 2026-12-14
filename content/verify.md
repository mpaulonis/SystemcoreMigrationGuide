# Verify the port in checkpoints

A clean build demonstrates that the migrated project resolves and compiles. Desktop simulation, replay, and physical testing answer different questions.

## From configuration to desktop behavior {#desktop}

1. Run a clean build on the normal full source set at each coherent checkpoint. Verify JUnit tests execute and confirm the deployed and desktop configurations resolve the intended vendor versions.
2. Run the robot with `gradlew run`. Check startup with missing cameras or optional devices, then disabled, autonomous, teleop, and Utility. Watch startup errors and mode transitions.
3. Exercise one full auto with pose reset and a moving cancellation. Test red, blue, and unknown alliance selection and validate the complete asset inventory.
4. Check input axes and button edges, drive default override and resumption, command timeouts/cancel cleanup, mechanism direction and stop behavior, and one scheduler pass per tick. Check dashboard displays and tunable writes.
5. Capture a simulation log and replay it through the real entry point or the production robot class. Check timing and selected mode transitions, and compare input/update and relevant output behavior. Inspect the output using your actual dashboard and analysis tools.

```powershell Normal Windows build and simulation
.\gradlew.bat clean build
.\gradlew.bat run
```

Run recorded acceptance commands at the commit for which they were written. The Alpha 8 snapshot has its own Commands v2 checks. The current repository's `tools/migration/acceptance.gradle` targets the later Commands v3 and BLine software and verifies a different dependency set. [Alpha 8 verification record and commands](https://github.com/mpaulonis/RobotFull2027From2026/blob/c197e29/docs/2027-migration/working/alpha8-upgrade-plan.md#checkpoint-5-results---2026-11-18)

## What the example verified {#case-study}

| Scope | Historical Alpha 8 acceptance on `c197e29` |
| --- | --- |
| Build | Normal clean build and packaging, 62 tests passed |
| SIM | Disabled, autonomous, teleop, Utility, virtual controls, moving auto pose reset and cancel, asset construction, and alliance flipping |
| REPLAY | Production robot consumed a generated full SIM log through EOF and wrote a separate replay log |
| Driver Station and dashboards | Physical axes and representative buttons checked with the tested controller transport, plus Elastic and AdvantageScope checked on desktop |
| Remaining | Physical Systemcore, firmware, bus and sensor wiring, competition DS/FMS, native steering/filtering, physical vision and rumble, log storage and representative real logs |

Desktop acceptance included controls and replay behavior under the exact pinned versions. It did not qualify the hardware, validate all dashboard widgets, or establish fidelity for every simulated mechanism.

## Rerun for this guide

On December 14, 2026, a fresh archive of `c197e29` passed `gradlew --offline clean build` with all 62 tests. The archived `checkpoint5Acceptance` and `checkpoint5Replay` tasks also passed. SIM exercised the enabled and disabled transitions, moving autonomous reset and cancel, virtual controls, and the sustained loop. Startup overrun warnings appeared. The later 3,391-sample timing soak recorded zero cycles above 20 ms, and replay produced a separate output WPILOG.

## Physical bring-up {#physical}

1. Match Systemcore OS/revision, the competition Driver Station, vendor firmware, and vision image to the selected release. Identify your actual CAN topology.
2. Deploy with the robot disabled. Verify static assets, devices present on each bus, and plausible sensor values before enabling mechanisms.
3. Check one subsystem at a time at low power. Confirm motor inversion, encoder signs, limits, follower behavior, stop behavior, and REV wrap and filtering.
4. Qualify camera sync, clocks, field origin, pose fusion, autonomous selection and motion, then practice full control transitions and verify log and offset storage.
5. Record the commit, vendor versions, and specific tests exercised. Keep any open hardware verification items visible when upgrading from Alpha 8 to Beta or release.
