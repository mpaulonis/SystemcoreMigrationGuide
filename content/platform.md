# Port the Java robot APIs

Keep the same control architecture for the initial Systemcore port. Fix platform contracts one family at a time and build between families.

## Imports and lifecycle {#lifecycle}

| 2026 package or API | Alpha 8 family |
| --- | --- |
| `edu.wpi.first.wpilibj2.command.*` | `org.wpilib.command2.*` including `button` and `sysid` |
| `RobotBase` and `TimedRobot` | `org.wpilib.framework.*` |
| `Timer`, `Notifier`, `RobotController` | `org.wpilib.system.*` |
| `DriverStation` | `org.wpilib.driverstation.MatchState` for match/alliance, `RobotState` for enabled/mode, `DriverStationErrors` for reporting |
| `NetworkTable*` | `org.wpilib.networktables.*` |
| `Alert` and `Pair` | `org.wpilib.util.*` |
| `Matrix` and `VecBuilder` | `org.wpilib.math.linalg.*` |
| `DCMotor` | `org.wpilib.math.system.DCMotor` |
| Controller, filter, estimator, and geometry families | `org.wpilib.math.controller`, `filter`, `estimator`, and `geometry` |
| Simulation and Java units | `org.wpilib.simulation.*` and `org.wpilib.units.*` |

```java Example 2026 entry point
import edu.wpi.first.wpilibj.RobotBase;

RobotBase.startRobot(Robot::new);
```
```java Example Alpha 8 entry point body and import
import org.wpilib.framework.RobotBase;

RobotBase.startRobot(Robot::new);
```

Match `application.mainClass` to the fully qualified class containing your `main` method. Replace `robotInit()` with constructor initialization. Preserve the initialization order, particularly starting the logger before constructing objects that register or use it. Keep the Commands v2 scheduler running once per `robotPeriodic()` tick, including disabled. Port `testInit` and `testPeriodic` to their Utility equivalents and verify the associated cancellation and outputs. Inspect lifecycle hooks in the specific robot base you use. Review the behavior of any simulation callbacks and thread-priority settings you carry forward.

```java Alpha 8 alerts use an explicit stable identifier
import org.wpilib.util.Alert;
import org.wpilib.util.Alert.Level;

var alert = new Alert("Drive/FrontLeft/Disconnected", "Front left drive disconnected", Level.HIGH);
alert.set(!connected);
```

Keep alert messages and trigger conditions. Map severity to `HIGH`, `MEDIUM`, and `LOW`. Tests that repeatedly construct alerts and subsystems should close alerts and release scheduler registrations between instances. Leave joystick connection warnings visible when the selected stack lacks a supported public silencer.

## Chassis and swerve math {#kinematics}

| 2026 usage | Alpha 8 action |
| --- | --- |
| `ChassisSpeeds` and its long field names | `ChassisVelocities` with `vx`, `vy`, `omega` in m/s, m/s, and rad/s |
| Static `fromFieldRelativeSpeeds` / `fromRobotRelativeSpeeds` | Convert the velocity instance with `toRobotRelative(heading)` or `toFieldRelative(heading)` |
| Static chassis discretization | Call `velocities.discretize(dtSeconds)` |
| `SwerveModuleState.speedMetersPerSecond` | `SwerveModuleVelocity.velocity` in m/s |
| `toSwerveModuleStates` / `toChassisSpeeds` | `toSwerveModuleVelocities` / `toChassisVelocities` |
| `desaturateWheelSpeeds` | Use the array returned by `desaturateWheelVelocities` |
| `SwerveModulePosition.distanceMeters` | `distance` in meters |
| `state.optimize()` and `cosineScale()` | Use the returned optimized/scaled velocity. Review any caller-visible mutation your code relied on. |
| `DifferentialDriveWheelSpeeds` / `MecanumDriveWheelSpeeds` | Use the corresponding `WheelVelocities` types and `toWheelVelocities` / `toChassisVelocities`. Verify each drivetrain in simulation and on hardware. |

```java Alpha 8 chassis and module flow
var robotRelative = fieldVelocities.toRobotRelative(heading);
var discrete = robotRelative.discretize(loopPeriodSeconds);
var desired = kinematics.toSwerveModuleVelocities(discrete);
var limited = SwerveDriveKinematics.desaturateWheelVelocities(desired, maxMetersPerSecond);
var applied = limited[moduleIndex].optimize(moduleAngle).cosineScale(moduleAngle);
```

Read back the values the module actually applied when publishing optimized setpoints. If an existing logger reads the original setpoint object, explicitly pass or copy the optimized values it needs. Verify ordering, signs, field-relative driving, wheel-radius conversion, saturation, gyro fallback, pose reset, and sample cadence with known inputs before retuning.

## Geometry, timing, and units {#time}

```java Before Alpha 8
var updatedPose = pose.exp(twist);
double timestampSeconds = RobotController.getTime() / 1.0e6;
```
```java Alpha 8
var updatedPose = pose.plus(twist.exp());
double timestampSeconds = Timer.getTimestamp();
```

Alpha 8 raw `RobotController.getTime()` is nanoseconds. `Timer.getTimestamp()` reads the same time source in seconds, including the installed AdvantageKit time supplier. Convert each time source according to its own contract. Camera capture time, NetworkTables wire timestamps, WPILOG timestamps, and estimator input may each use different units. Use exact fixture times in tests.

`Translation2d.getAngle()` returns an `Optional`. Choose a zero-vector policy appropriate to the caller. Use `orElse(Rotation2d.ZERO)` where a zero-angle fallback is appropriate. Also review `MathUtil.clamp` → Java `Math.clamp`, `interpolate` → `MathUtil.lerp`, and enum casing such as `Alliance.RED` and `SysIdRoutine.Direction.FORWARD`. Replace mutable Java measure objects with immutable measures and explicitly update the reference when the value changes.

## Simulation model boundaries {#sim-models}

| Old call | Alpha 8 operation used here |
| --- | --- |
| `LinearSystemId.createDCMotorSystem` | `Models.singleJointedArmFromPhysicalConstants` for a model with matching motor, inertia, and gearing |
| `LinearSystemId.createFlywheelSystem` | `Models.flywheelFromPhysicalConstants` |
| `LinearSystemId.createElevatorSystem` | `Models.elevatorFromPhysicalConstants` |
| `getAngularPositionRad` / `getAngularVelocityRadPerSec` | `getAngularPosition()` / `getAngularVelocity()` with radians and rad/s |
| Simulator RPM or rotation convenience getters | Convert units explicitly at the same IO boundary |
| Elevator, arm, and simulated current getters with unit suffixes | Use the installed class's `getPosition`, `getVelocity`, `getAngle`, or `getCurrentDraw`, as appropriate |

Preserve the parameters and exposed units. A flywheel PID tuned for RPM needs an explicit rad/s-to-RPM conversion in its SIM feedback. Keep real hardware construction inside REAL IO and use SIM or no-op/replayed IO for the other modes. An `ElevatorSim` can model mechanism motion without constructing real Talon IO. Compare simulated Motion Magic behavior with hardware before using it to guide tuning.

## Removed abstractions {#removed}

- For `PIDCommand`, `ProfiledPIDCommand`, `TrapezoidProfileCommand`, and their subsystem equivalents, compose your own Commands v2 behavior around the controller or profile. Preserve controller reset, scheduler requirements, per-tick calculation, completion and interrupted cleanup.
- For differential-drive `RamseteController` or `RamseteCommand`, WPILib directs teams to `LTVUnicycleController`. Rebuild and tune the path-following command around the new controller and exercise straight, curved, and reversed routes.
- For a removed `MotorControllerGroup` or a motor call that no longer fits its driver API, review the individual request or follower semantics. Check zero output, stop, neutral, and disable separately.
- For removed runtime or tooling dependencies, search deploy files, launch tasks, build scripts, and dashboards in addition to Java imports. [WPILib removed features](https://docs.wpilib.org/en/latest/docs/yearly-overview/removed-features.html)
