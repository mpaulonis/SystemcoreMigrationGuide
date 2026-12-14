# Versions and sources

This guide is based on migrating a real 2026 FRC Java robot project to WPILib 2027 Alpha 8 and Systemcore.

## Reference versions {#versions}

| Component | 2026 reference | Alpha 8 reference |
| --- | --- | --- |
| WPILib / GradleRIO | `2026.2.1` | `2027.0.0-alpha-8` |
| Java source and target | 17 | 25, installed Temurin `25.0.4.1+1-LTS` |
| Gradle wrapper | `8.11` | `9.4.1` |
| Commands | `WPILibNewCommands.json` | `CommandsV2.json`, resolved `org.wpilib:commandsv2-java:2027.0.0-alpha-8` |
| Phoenix 6 | `26.1.0` | `26.70.0-alpha-2` |
| REVLib | `2026.0.1` | `2027.0.0-alpha-9` |
| PhotonLib and targeting | `v2026.1.1-rc-3` | `dev-v2027.0.0-alpha-2-89-g4b8d9b50` |
| AdvantageKit and AutoLog | `26.0.0` | `27.0.0-alpha-7` runtime and processor |
| PathPlanner Java | `2026.1.2` | `2027.0.0-alpha-4.1` for Commands v2 |
| AprilTag and CameraServer | Bundled with WPILib | Vendordep definitions `1.0.0`, with WPILib Java/JNI version substitution and OpenCV `2027-4.13.0-3` |
| Build plugins | `gversion 1.10`, `Spotless 6.12.0`, `FreeFair Lombok 8.13.1` | `gversion 1.10`, `Spotless 8.6.0`, `Shadow 9.3.0` |
| Tests | JUnit Jupiter `5.10.1` | JUnit Jupiter `5.10.1` |

Some Alpha 8 installations use the folder label `2027_alpha7`. Check the resolved GradleRIO and Java/JNI artifact versions, and verify vendor compatibility before using these pins on a different release.

## Public documentation {#evidence}

- [WPILib Alpha 8 release](https://github.com/wpilibsuite/allwpilib/releases/tag/v2027.0.0-alpha-8) and [tagged source](https://github.com/wpilibsuite/allwpilib/tree/v2027.0.0-alpha-8). On a matching local installation, inspect `documentation/java/index.html` and the Maven source JARs. The GradleRIO Alpha 8 artifact includes `WPIJavaExtension.java` and `WPILibJavaArtifact.java`.
- [WPILib removed features](https://docs.wpilib.org/en/latest/docs/yearly-overview/removed-features.html) and [Systemcore vendor compatibility notes](https://github.com/wpilibsuite/SystemcoreTesting). These are maintained references, so consult the exact installed APIs for Alpha 8. Verify hardware support separately for your target and firmware.

## Systemcore workshop {#provenance}

The August 22, 2026 Systemcore Crash Course and workshop cover the initial migration workflow. Use the installed Alpha 8 API for version-specific signatures. [Crash Course migration segment, 1:23:52–1:48:47](https://www.youtube.com/watch?v=e9jnEKkcZs0) · [Workshop slides 34–55](https://docs.google.com/presentation/d/1OQu0OM_s0T9090txd0SFCrPN3cJeUBLY_krv6xqwySM/edit)
