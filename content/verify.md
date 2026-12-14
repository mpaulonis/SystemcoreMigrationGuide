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

Record the exact versions and commands used for your own verification. Desktop results can establish software behavior, while hardware tests establish wiring, firmware, sensor, and mechanism behavior.

## Physical bring-up {#physical}

1. Match Systemcore OS/revision, the competition Driver Station, vendor firmware, and vision image to the selected release. Identify your actual CAN topology.
2. Deploy with the robot disabled. Verify static assets, devices present on each bus, and plausible sensor values before enabling mechanisms.
3. Check one subsystem at a time at low power. Confirm motor inversion, encoder signs, limits, follower behavior, stop behavior, and REV wrap and filtering.
4. Qualify camera sync, clocks, field origin, pose fusion, autonomous selection and motion, then practice full control transitions and verify log and offset storage.
5. Record the commit, vendor versions, and specific tests exercised. Keep any open hardware verification items visible when upgrading from Alpha 8 to Beta or release.
