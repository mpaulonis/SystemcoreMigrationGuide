# Versions and sources

This is a versioned guide for the tested Java Commands v2 and LoggedRobot checkpoint. Use the exact artifacts to verify your port and revisit compatibility when upgrading beyond Alpha 8.

## Tested versions {#versions}

| Component | 2026 baseline | Alpha 8 acceptance |
| --- | --- | --- |
| WPILib / GradleRIO | `2026.2.1` | `2027.0.0-alpha-8` |
| Java source and target | 17 | 25, installed Temurin `25.0.4.1+1-LTS` |
| Gradle wrapper | `8.11` | `9.4.1` |
| Commands | `WPILibNewCommands.json` | `CommandsV2.json`, resolved `org.wpilib:commandsv2-java:2027.0.0-alpha-8` |
| Phoenix 6 | `26.1.0` | `26.70.0-alpha-2` |
| REVLib | `2026.0.1` | `2027.0.0-alpha-9` |
| PhotonLib and targeting | `v2026.1.1-rc-3` | `dev-v2027.0.0-alpha-2-89-g4b8d9b50` |
| AdvantageKit and AutoLog | `26.0.0` | `27.0.0-alpha-7` runtime and processor |
| PathPlanner Java | `2026.1.2` | `2027.0.0-alpha-4.1` at this Commands v2 checkpoint |
| AprilTag and CameraServer | Part of old project stack | Vendordep definitions `1.0.0`, with WPILib Java/JNI version substitution and OpenCV `2027-4.13.0-3` |
| Build plugins | `gversion 1.10`, `Spotless 6.12.0`, `FreeFair Lombok 8.13.1` | `gversion 1.10`, `Spotless 8.6.0`, `Shadow 9.3.0` |
| Tests | JUnit Jupiter `5.10.1` | JUnit Jupiter `5.10.1` |

The WPILib folder is labeled `2027_alpha7` on the tested setup. Use resolved GradleRIO and Java/JNI artifacts for the actual versions. This matrix is based on the frozen acceptance vendordeps. The later Photon build present in a local working tree was outside that acceptance record. [2026 vendordeps](https://github.com/mpaulonis/RobotFull2027From2026/tree/0ca608882a9812e30d472bb3d67fc5360f59f7b8/vendordeps) · [Accepted Alpha 8 vendordeps](https://github.com/mpaulonis/RobotFull2027From2026/tree/c197e29/vendordeps)

## Case study and exact evidence {#evidence}

- [Committed 2026 baseline](https://github.com/mpaulonis/RobotFull2027From2026/tree/0ca608882a9812e30d472bb3d67fc5360f59f7b8). Its `src`, `vendordeps`, and `build.gradle` match the sibling `Robot2026Postseason` checkpoint inspected for this guide.
- [Accepted Alpha 8 port](https://github.com/mpaulonis/RobotFull2027From2026/tree/c197e29). This predates the later BLine, OpModes, and Commands v3 work.
- [Baseline-to-acceptance comparison](https://github.com/mpaulonis/RobotFull2027From2026/compare/0ca6088...c197e29). For a narrow terminal review use `git diff 0ca6088 c197e29 -- build.gradle settings.gradle vendordeps src/main/java`.
- [Acceptance report](https://github.com/mpaulonis/RobotFull2027From2026/blob/c197e29/docs/2027-migration/working/final-report.md) and [checkpoint details](https://github.com/mpaulonis/RobotFull2027From2026/blob/c197e29/docs/2027-migration/working/alpha8-upgrade-plan.md).
- [WPILib Alpha 8 release](https://github.com/wpilibsuite/allwpilib/releases/tag/v2027.0.0-alpha-8) and [tagged source](https://github.com/wpilibsuite/allwpilib/tree/v2027.0.0-alpha-8). On a matching local installation, inspect `documentation/java/index.html` and the Maven source JARs. The checked GradleRIO Alpha 8 artifact includes `WPIJavaExtension.java` and `WPILibJavaArtifact.java`.
- [WPILib removed features](https://docs.wpilib.org/en/latest/docs/yearly-overview/removed-features.html) and [Systemcore vendor compatibility notes](https://github.com/wpilibsuite/SystemcoreTesting). These are maintained references, so consult the exact installed APIs for Alpha 8. Lookup entries describing hardware outside the example identify that evidence boundary.

## Original workshop and earlier port {#provenance}

The original migration guidance drew on the Systemcore Crash Course (August 22, 2026), especially 1:23:52–1:48:47, workshop slides 34–55, and the earlier DriveVision Track A trial. Those materials explain the original workflow and earlier alpha observations. The Alpha 8 recipe here follows the accepted source, installed APIs, and recorded tests. [Crash Course video](https://www.youtube.com/watch?v=e9jnEKkcZs0) · [Workshop slides](https://docs.google.com/presentation/d/1OQu0OM_s0T9090txd0SFCrPN3cJeUBLY_krv6xqwySM/edit) · [Historical provenance](https://github.com/mpaulonis/RobotFull2027From2026/blob/337a174/docs/2027-migration/source-material/README.md) · [DriveVision case study](https://github.com/mpaulonis/RobotFull2027From2026/blob/337a174/docs/2027-migration/case-studies/drivevision-track-a.md)
