# Migrate a 2026 FRC Java robot to Systemcore

An ordered migration guide and a searchable reference for WPILib 2027 Alpha 8. Follow a working Commands v2 port from a 2026 roboRIO project through a clean build, desktop simulation, and replay.

## Work through the migration

1. [Reconcile the Gradle build](build.html). Import into a separate directory and recover your own plugins, tasks, dependencies, generated sources, and assets.
2. [Port the robot APIs](platform.html). Fix startup, Commands v2 imports, geometry, swerve, timestamps, and simulation models.
3. [Audit hardware and controls](hardware.html). Map CAN buses and ports, preserve vendor units and configuration, and exercise the real Driver Station mapping.
4. [Preserve vision, autonomous behavior, and telemetry](data.html). Check coordinate frames, selection, logging, and dashboard consumers.
5. [Verify each checkpoint](verify.html). Progress from clean builds to desktop mode transitions and staged physical checks.

## Look up a breaking change

- [API and error lookup](lookup.html). Search a 2026 class or a fragment such as `simulateJava`, `roborioDebug`, `SwerveModuleState`, or `SmartDashboard`.
- [Exact versions and source evidence](sources.html). Find the tested vendor pins, the before-and-after commits, and the original workshop materials.
- [Commands v3 Field Guide](https://github.com/mpaulonis/CommandsV3FieldGuide). Use this companion when you choose to migrate command frameworks.

## What this example covers

The worked example uses Alpha 8 with Commands v2 and AdvantageKit `LoggedRobot`. Teams using `TimedRobot` can follow the same platform workflow with their own startup and logging configuration. The example successfully ran on desktop with its pinned PathPlanner Java alpha. The current robot subsequently moved to BLine, OpModes, and Commands v3. The example's desktop results apply to the recorded checkpoint, and physical Systemcore qualification remains separate.

## Before changing code

Commit the running 2026 robot. Inventory the build, vendordeps, annotation processors, hardware and firmware, deploy assets, driver controls, logs, and tests. Record the CAN topology, motor settings, encoder units and signs, geometry, camera calibration, command requirements, and dashboard keys that your port must preserve. Agree on the intended framework and robot lifecycle before importing.
