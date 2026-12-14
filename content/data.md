# Preserve vision, autonomous behavior, and telemetry

The port is successful when producers and consumers still agree on geometry, units, time, and schema. Review the camera feed, autonomous selection, NetworkTables clients, and logs as a system.

## Field and PhotonVision {#vision}

```java 2026 field layout
var layout = AprilTagFieldLayout.loadField(AprilTagFields.kDefaultField);
```
```java Alpha 8 field configuration
import org.wpilib.fields.Field;
import org.wpilib.fields.Fields;

Field layout = Fields.FRC_2026_REBUILT_WELDED.loadField();
```

Pin the same field variant during the migration. This robot tested all 32 tag poses, dimensions, and origin against its previously captured fixture. Preserve camera names, robot-to-camera transforms, capture timestamps, unread-frame handling, quality filters, and covariance. Compare pose resets with camera observations in flight. Per-frame distance accumulation and guarding an empty pose estimate were local fixes in this example. Match the PhotonLib Java and targeting artifacts and camera image when doing physical qualification. [Field layout test](https://github.com/mpaulonis/RobotFull2027From2026/blob/c197e29/src/test/java/frc/robot/subsystems/vision/FieldLayoutMigrationTest.java)

Check `org.wpilib.vision.stream.CameraServer` and `org.wpilib.vision.apriltag` where your robot uses the direct camera/AprilTag APIs. CameraServer and AprilTag have separate bundled definitions on this stack. Missing cameras should leave a predictable startup state in both SIM and REAL.

## Autonomous integration {#auto}

Inventory every autonomous name and deployed asset. Confirm the pinned library can resolve against your WPILib and command framework, parse the current asset format, accept the new chassis velocity type, and consume robot-relative measured velocity and output callbacks in the expected frame. Keep the reset contract, including any camera queue reset the estimator depends on. Test red, blue, and unknown alliance. The example project deliberately changed its unknown-alliance callback policy, so preserve or explicitly choose your own.

At the accepted Alpha 8 Commands v2 checkpoint, the pinned PathPlanner Java alpha constructed all 20 autos and loaded 28 paths. That evidence applies to that version and framework. The later BLine and Commands v3 implementation used a different integration. Teams evaluating a kickoff release should recheck Java artifacts, assets, mode integration, and vendor support at that release. [SystemcoreTesting PathPlanner notes](https://github.com/wpilibsuite/SystemcoreTesting/blob/main/PathPlannerLib.md)

## Telemetry and tunables {#telemetry}

SmartDashboard's old Java publishing calls used in this robot were replaced by `Telemetry` for state and `Tunables` for driver-editable controls. The existing `/SmartDashboard` path could still be used through a registered backend. Preserve the root, each critical key, type, update cadence, and dashboard consumer behavior. Register the backend before publishing, and test editable values in both directions.

```java Alpha 8 Commands v2 scheduler publishing from the case study
var nt = NetworkTableInstance.getDefault();
TelemetryRegistry.registerBackend("/SmartDashboard", new NetworkTablesTelemetryBackend(nt, ""));
TunableRegistry.registerBackend("/SmartDashboard", new NetworkTablesTunableBackend(nt, ""));
Tunables.publish("SmartDashboard/Scheduler", CommandScheduler.getInstance());

// In robotPeriodic(), following the scheduler update:
Telemetry.log("SmartDashboard/Scheduler", CommandScheduler.getInstance());
```

The backend types are in `org.wpilib.backend`, registry types in `org.wpilib.telemetry` and `org.wpilib.tunable`. `Mechanism2d` remains in `org.wpilib.smartdashboard` and is telemetry-loggable. Update the drawing, then log each live sample. For `NetworkTableEvent.Kind` use the new enum casing such as `VALUE_ALL`, and for `NetworkTableType` use names such as `DOUBLE` and `BOOLEAN`. Keep paths and wire-type expectations explicit.

Alpha 8 added an optional compatibility shim for some older dashboard consumers of WPILib's `Selectable`. That is separate from the worked robot's AdvantageKit chooser. Re-test each widget. Shuffleboard and the SmartDashboard desktop application are also migration concerns separate from Java imports. [Alpha 8 release notes](https://github.com/wpilibsuite/allwpilib/releases/tag/v2027.0.0-alpha-8)

## AdvantageKit and replay {#logging}

```java Direct AdvantageKit chooser with explicit entries
var chooser = new LoggedNetworkChooser<Command>("/SmartDashboard/Auto Choices");
chooser.addDefault("None", Commands.none());
chooser.add("Example auto", autoCommand);
```

`LoggedNetworkChooser` replaces `LoggedDashboardChooser` in this AdvantageKit version. The chooser path and input log key can remain, while the selection endpoints are `selected/tune` and `selected/value`. Test selection readback and the default. The PathPlanner-backed constructor was used at the historical checkpoint, and the direct example is useful when building the options yourself.

Verify matching runtime and `akit-autolog` versions, generated input classes, logger metadata and receiver order, mode-specific IO, real log location, and replay timing. Retiring optional URCL and vendor raw logging was specific to this port. Keep the explicit AdvantageKit input streams and record any added diagnostic fields. Verify a generated current-format WPILOG first, then test representative real or historical logs you need to support. WPILOG storage and the 2026 `/U/logs` or home-directory assumptions need physical verification on Systemcore. [AdvantageKit Systemcore notes](https://github.com/wpilibsuite/SystemcoreTesting/blob/main/AdvantageKit.md)
