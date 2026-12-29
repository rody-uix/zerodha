import fs from 'node:fs';
import path from 'node:path';

const root = '/Users/rodipui/Documents/Rodip info/zerodha';
const appRoot = path.join(root, 'CoinByZerodha');
const srcRoot = path.join(appRoot, 'CoinByZerodha');
const testRoot = path.join(appRoot, 'CoinByZerodhaTests');
const assetsRoot = path.join(srcRoot, 'Resources', 'Assets.xcassets');
const svgSource = path.join(root, 'scripts', 'master-svgs');

// Create directory skeleton
const dirs = [
  path.join(appRoot, 'CoinByZerodha.xcodeproj'),
  path.join(srcRoot, 'App'),
  path.join(srcRoot, 'DesignSystem', 'Tokens'),
  path.join(srcRoot, 'DesignSystem', 'Components'),
  path.join(srcRoot, 'Models'),
  path.join(srcRoot, 'Services'),
  path.join(srcRoot, 'Features', 'Onboarding'),
  path.join(srcRoot, 'Features', 'Home'),
  path.join(srcRoot, 'Features', 'Discover'),
  path.join(srcRoot, 'Features', 'FundDetail'),
  path.join(srcRoot, 'Features', 'OrderFlow'),
  path.join(srcRoot, 'Features', 'Investments'),
  path.join(srcRoot, 'Features', 'Account'),
  path.join(srcRoot, 'Features', 'Extended'),
  assetsRoot,
  testRoot,
];

for (const d of dirs) fs.mkdirSync(d, { recursive: true });

function writeJSON(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2) + '\n');
}

// Root Assets.xcassets Contents.json
writeJSON(path.join(assetsRoot, 'Contents.json'), {
  info: { author: 'xcode', version: 1 },
});

// AppIcon.appiconset
writeJSON(path.join(assetsRoot, 'AppIcon.appiconset', 'Contents.json'), {
  images: [{ idiom: 'universal', platform: 'ios', size: '1024x1024' }],
  info: { author: 'xcode', version: 1 },
});

// Helper for adaptive Light/Dark color sets
function hexToComponents(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return {
    alpha: '1.000',
    blue: b.toFixed(3),
    green: g.toFixed(3),
    red: r.toFixed(3),
  };
}

const colorTokens = {
  AccentColor: { light: '#387ED1', dark: '#4F94E8' },
  BrandPrimary: { light: '#387ED1', dark: '#4F94E8' },
  BrandSubtle: { light: '#EEF4FC', dark: '#16253A' },
  SemanticProfit: { light: '#168A4E', dark: '#30B86F' },
  SemanticLoss: { light: '#C93B3B', dark: '#E85D5D' },
  SemanticWarning: { light: '#B86E00', dark: '#E69924' },
  SurfaceElevated: { light: '#F7F8FA', dark: '#1C1C1E' },
};

for (const [name, { light, dark }] of Object.entries(colorTokens)) {
  writeJSON(path.join(assetsRoot, `${name}.colorset`, 'Contents.json'), {
    colors: [
      {
        color: { 'color-space': 'srgb', components: hexToComponents(light) },
        idiom: 'universal',
      },
      {
        appearances: [{ appearance: 'luminosity', value: 'dark' }],
        color: { 'color-space': 'srgb', components: hexToComponents(dark) },
        idiom: 'universal',
      },
    ],
    info: { author: 'xcode', version: 1 },
  });
}

// Bundle 17 crisp Cowrywise 3D isometric vector illustrations from scripts/master-svgs
const illustrationMap = {
  IllustDirectGrowth: '001.svg',
  IllustGovtBonds: '037.svg',
  IllustSIPStepUp: '041.svg',
  IllustNPSRetirement: '049.svg',
  IllustEmptyWatchlist: '071.svg',
  IllustEmptyPortfolio: '072.svg',
  IllustEmptyOrders: '075.svg',
  IllustNoSearchResults: '080.svg',
  IllustNoNotifications: '082.svg',
  IllustNoActiveSIPs: '086.svg',
  IllustEmptyCart: '090.svg',
  IllustOrderSuccess: '101.svg',
  IllustPaymentFailed: '132.svg',
  IllustMandateAutopay: '135.svg',
  IllustOfflineCloud: '142.svg',
  IllustTaxELSS: '188.svg',
  IllustCDSLSecurity: '231.svg',
};

let copiedCount = 0;
for (const [assetName, fileName] of Object.entries(illustrationMap)) {
  const srcFile = path.join(svgSource, fileName);
  if (!fs.existsSync(srcFile)) {
    throw new Error(`Missing master SVG: ${srcFile}`);
  }
  const destDir = path.join(assetsRoot, `${assetName}.imageset`);
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(srcFile, path.join(destDir, `${assetName}.svg`));
  writeJSON(path.join(destDir, 'Contents.json'), {
    images: [{ filename: `${assetName}.svg`, idiom: 'universal' }],
    info: { author: 'xcode', version: 1 },
    properties: {
      'preserves-vector-representation': true,
      'template-rendering-intent': 'original',
    },
  });
  copiedCount++;
}

// Generate modern Xcode 16+ project.pbxproj using PBXFileSystemSynchronizedRootGroup
const pbxproj = `// !$*UTF8*$!
{
	archiveVersion = 1;
	classes = {
	};
	objectVersion = 77;
	objects = {

/* Begin PBXContainerItemProxy section */
		AA0000100000000000000001 /* PBXContainerItemProxy */ = {
			isa = PBXContainerItemProxy;
			containerPortal = AA0000010000000000000001 /* Project object */;
			proxyType = 1;
			remoteGlobalIDString = AA0000050000000000000001;
			remoteInfo = CoinByZerodha;
		};
/* End PBXContainerItemProxy section */

/* Begin PBXFileReference section */
		AA0000030000000000000001 /* CoinByZerodha.app */ = {isa = PBXFileReference; explicitFileType = wrapper.application; includeInIndex = 0; path = CoinByZerodha.app; sourceTree = BUILT_PRODUCTS_DIR; };
		AA0000030000000000000002 /* CoinByZerodhaTests.xctest */ = {isa = PBXFileReference; explicitFileType = wrapper.cfbundle; includeInIndex = 0; path = CoinByZerodhaTests.xctest; sourceTree = BUILT_PRODUCTS_DIR; };
/* End PBXFileReference section */

/* Begin PBXFileSystemSynchronizedRootGroup section */
		AA0000040000000000000001 /* CoinByZerodha */ = {
			isa = PBXFileSystemSynchronizedRootGroup;
			path = CoinByZerodha;
			sourceTree = "<group>";
		};
		AA0000040000000000000002 /* CoinByZerodhaTests */ = {
			isa = PBXFileSystemSynchronizedRootGroup;
			path = CoinByZerodhaTests;
			sourceTree = "<group>";
		};
/* End PBXFileSystemSynchronizedRootGroup section */

/* Begin PBXFrameworksBuildPhase section */
		AA0000060000000000000001 /* Frameworks */ = {
			isa = PBXFrameworksBuildPhase;
			buildActionMask = 2147483647;
			files = (
			);
			runOnlyForDeploymentPostprocessing = 0;
		};
		AA0000060000000000000002 /* Frameworks */ = {
			isa = PBXFrameworksBuildPhase;
			buildActionMask = 2147483647;
			files = (
			);
			runOnlyForDeploymentPostprocessing = 0;
		};
/* End PBXFrameworksBuildPhase section */

/* Begin PBXGroup section */
		AA0000020000000000000001 = {
			isa = PBXGroup;
			children = (
				AA0000040000000000000001 /* CoinByZerodha */,
				AA0000040000000000000002 /* CoinByZerodhaTests */,
				AA0000020000000000000002 /* Products */,
			);
			sourceTree = "<group>";
		};
		AA0000020000000000000002 /* Products */ = {
			isa = PBXGroup;
			children = (
				AA0000030000000000000001 /* CoinByZerodha.app */,
				AA0000030000000000000002 /* CoinByZerodhaTests.xctest */,
			);
			name = Products;
			sourceTree = "<group>";
		};
/* End PBXGroup section */

/* Begin PBXNativeTarget section */
		AA0000050000000000000001 /* CoinByZerodha */ = {
			isa = PBXNativeTarget;
			buildConfigurationList = AA0000090000000000000002 /* Build configuration list for PBXNativeTarget "CoinByZerodha" */;
			buildPhases = (
				AA0000070000000000000001 /* Sources */,
				AA0000060000000000000001 /* Frameworks */,
				AA0000080000000000000001 /* Resources */,
			);
			buildRules = (
			);
			dependencies = (
			);
			fileSystemSynchronizedGroups = (
				AA0000040000000000000001 /* CoinByZerodha */,
			);
			name = CoinByZerodha;
			productName = CoinByZerodha;
			productReference = AA0000030000000000000001 /* CoinByZerodha.app */;
			productType = "com.apple.product-type.application";
		};
		AA0000050000000000000002 /* CoinByZerodhaTests */ = {
			isa = PBXNativeTarget;
			buildConfigurationList = AA0000090000000000000003 /* Build configuration list for PBXNativeTarget "CoinByZerodhaTests" */;
			buildPhases = (
				AA0000070000000000000002 /* Sources */,
				AA0000060000000000000002 /* Frameworks */,
				AA0000080000000000000002 /* Resources */,
			);
			buildRules = (
			);
			dependencies = (
				AA0000110000000000000001 /* PBXTargetDependency */,
			);
			fileSystemSynchronizedGroups = (
				AA0000040000000000000002 /* CoinByZerodhaTests */,
			);
			name = CoinByZerodhaTests;
			productName = CoinByZerodhaTests;
			productReference = AA0000030000000000000002 /* CoinByZerodhaTests.xctest */;
			productType = "com.apple.product-type.bundle.unit-test";
		};
/* End PBXNativeTarget section */

/* Begin PBXProject section */
		AA0000010000000000000001 /* Project object */ = {
			isa = PBXProject;
			attributes = {
				BuildIndependentTargetsInParallel = 1;
				LastSwiftUpdateCheck = 1600;
				LastUpgradeCheck = 1600;
				TargetAttributes = {
					AA0000050000000000000001 = {
						CreatedOnToolsVersion = 16.0;
					};
					AA0000050000000000000002 = {
						CreatedOnToolsVersion = 16.0;
						TestTargetID = AA0000050000000000000001;
					};
				};
			};
			buildConfigurationList = AA0000090000000000000001 /* Build configuration list for PBXProject "CoinByZerodha" */;
			developmentRegion = en;
			hasScannedForEncodings = 0;
			knownRegions = (
				en,
				Base,
			);
			mainGroup = AA0000020000000000000001;
			minimizedProjectReferenceProxies = 1;
			preferredProjectObjectVersion = 77;
			productRefGroup = AA0000020000000000000002 /* Products */;
			projectDirPath = "";
			projectRoot = "";
			targets = (
				AA0000050000000000000001 /* CoinByZerodha */,
				AA0000050000000000000002 /* CoinByZerodhaTests */,
			);
		};
/* End PBXProject section */

/* Begin PBXResourcesBuildPhase section */
		AA0000080000000000000001 /* Resources */ = {
			isa = PBXResourcesBuildPhase;
			buildActionMask = 2147483647;
			files = (
			);
			runOnlyForDeploymentPostprocessing = 0;
		};
		AA0000080000000000000002 /* Resources */ = {
			isa = PBXResourcesBuildPhase;
			buildActionMask = 2147483647;
			files = (
			);
			runOnlyForDeploymentPostprocessing = 0;
		};
/* End PBXResourcesBuildPhase section */

/* Begin PBXSourcesBuildPhase section */
		AA0000070000000000000001 /* Sources */ = {
			isa = PBXSourcesBuildPhase;
			buildActionMask = 2147483647;
			files = (
			);
			runOnlyForDeploymentPostprocessing = 0;
		};
		AA0000070000000000000002 /* Sources */ = {
			isa = PBXSourcesBuildPhase;
			buildActionMask = 2147483647;
			files = (
			);
			runOnlyForDeploymentPostprocessing = 0;
		};
/* End PBXSourcesBuildPhase section */

/* Begin PBXTargetDependency section */
		AA0000110000000000000001 /* PBXTargetDependency */ = {
			isa = PBXTargetDependency;
			target = AA0000050000000000000001 /* CoinByZerodha */;
			targetProxy = AA0000100000000000000001 /* PBXContainerItemProxy */;
		};
/* End PBXTargetDependency section */

/* Begin XCBuildConfiguration section */
		AA00000A0000000000000001 /* Debug */ = {
			isa = XCBuildConfiguration;
			buildSettings = {
				ALWAYS_SEARCH_USER_PATHS = NO;
				ASSETCATALOG_COMPILER_GENERATE_SWIFT_ASSET_SYMBOL_EXTENSIONS = YES;
				CLANG_ENABLE_MODULES = YES;
				CLANG_ENABLE_OBJC_ARC = YES;
				COPY_PHASE_STRIP = NO;
				DEBUG_INFORMATION_FORMAT = dwarf;
				ENABLE_STRICT_OBJC_MSGSEND = YES;
				ENABLE_TESTABILITY = YES;
				ENABLE_USER_SCRIPT_SANDBOXING = YES;
				GCC_DYNAMIC_NO_PIC = NO;
				GCC_OPTIMIZATION_LEVEL = 0;
				IPHONEOS_DEPLOYMENT_TARGET = 18.0;
				MTL_ENABLE_DEBUG_INFO = INCLUDE_SOURCE;
				ONLY_ACTIVE_ARCH = YES;
				SDKROOT = iphoneos;
				SWIFT_ACTIVE_COMPILATION_CONDITIONS = "DEBUG $(inherited)";
				SWIFT_OPTIMIZATION_LEVEL = "-Onone";
				SWIFT_VERSION = 6.0;
			};
			name = Debug;
		};
		AA00000A0000000000000002 /* Release */ = {
			isa = XCBuildConfiguration;
			buildSettings = {
				ALWAYS_SEARCH_USER_PATHS = NO;
				ASSETCATALOG_COMPILER_GENERATE_SWIFT_ASSET_SYMBOL_EXTENSIONS = YES;
				CLANG_ENABLE_MODULES = YES;
				CLANG_ENABLE_OBJC_ARC = YES;
				COPY_PHASE_STRIP = NO;
				DEBUG_INFORMATION_FORMAT = "dwarf-with-dsym";
				ENABLE_NS_ASSERTIONS = NO;
				ENABLE_STRICT_OBJC_MSGSEND = YES;
				ENABLE_USER_SCRIPT_SANDBOXING = YES;
				IPHONEOS_DEPLOYMENT_TARGET = 18.0;
				SDKROOT = iphoneos;
				SWIFT_COMPILATION_MODE = wholemodule;
				SWIFT_VERSION = 6.0;
				VALIDATE_PRODUCT = YES;
			};
			name = Release;
		};
		AA00000A0000000000000003 /* Debug */ = {
			isa = XCBuildConfiguration;
			buildSettings = {
				ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;
				ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME = AccentColor;
				CODE_SIGN_STYLE = Automatic;
				CURRENT_PROJECT_VERSION = 1;
				DEVELOPMENT_ASSET_PATHS = "";
				ENABLE_PREVIEWS = YES;
				GENERATE_INFOPLIST_FILE = YES;
				INFOPLIST_KEY_CFBundleDisplayName = Coin;
				INFOPLIST_KEY_NSFaceIDUsageDescription = "Unlock Coin by Zerodha securely using Face ID.";
				INFOPLIST_KEY_UIApplicationSceneManifest_Generation = YES;
				INFOPLIST_KEY_UIApplicationSupportsIndirectInputEvents = YES;
				INFOPLIST_KEY_UILaunchScreen_Generation = YES;
				INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone = "UIInterfaceOrientationPortrait";
				LD_RUNPATH_SEARCH_PATHS = (
					"$(inherited)",
					"@executable_path/Frameworks",
				);
				MARKETING_VERSION = 1.0;
				PRODUCT_BUNDLE_IDENTIFIER = com.rodip.CoinByZerodha;
				PRODUCT_NAME = "$(TARGET_NAME)";
				SWIFT_EMIT_LOC_STRINGS = YES;
				TARGETED_DEVICE_FAMILY = "1";
			};
			name = Debug;
		};
		AA00000A0000000000000004 /* Release */ = {
			isa = XCBuildConfiguration;
			buildSettings = {
				ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;
				ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME = AccentColor;
				CODE_SIGN_STYLE = Automatic;
				CURRENT_PROJECT_VERSION = 1;
				DEVELOPMENT_ASSET_PATHS = "";
				ENABLE_PREVIEWS = YES;
				GENERATE_INFOPLIST_FILE = YES;
				INFOPLIST_KEY_CFBundleDisplayName = Coin;
				INFOPLIST_KEY_NSFaceIDUsageDescription = "Unlock Coin by Zerodha securely using Face ID.";
				INFOPLIST_KEY_UIApplicationSceneManifest_Generation = YES;
				INFOPLIST_KEY_UIApplicationSupportsIndirectInputEvents = YES;
				INFOPLIST_KEY_UILaunchScreen_Generation = YES;
				INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone = "UIInterfaceOrientationPortrait";
				LD_RUNPATH_SEARCH_PATHS = (
					"$(inherited)",
					"@executable_path/Frameworks",
				);
				MARKETING_VERSION = 1.0;
				PRODUCT_BUNDLE_IDENTIFIER = com.rodip.CoinByZerodha;
				PRODUCT_NAME = "$(TARGET_NAME)";
				SWIFT_EMIT_LOC_STRINGS = YES;
				TARGETED_DEVICE_FAMILY = "1";
			};
			name = Release;
		};
		AA00000A0000000000000005 /* Debug */ = {
			isa = XCBuildConfiguration;
			buildSettings = {
				BUNDLE_LOADER = "$(TEST_HOST)";
				CODE_SIGN_STYLE = Automatic;
				CURRENT_PROJECT_VERSION = 1;
				GENERATE_INFOPLIST_FILE = YES;
				IPHONEOS_DEPLOYMENT_TARGET = 18.0;
				MARKETING_VERSION = 1.0;
				PRODUCT_BUNDLE_IDENTIFIER = com.rodip.CoinByZerodhaTests;
				PRODUCT_NAME = "$(TARGET_NAME)";
				SWIFT_EMIT_LOC_STRINGS = NO;
				TARGETED_DEVICE_FAMILY = "1";
				TEST_HOST = "$(BUILT_PRODUCTS_DIR)/CoinByZerodha.app/$(BUNDLE_EXECUTABLE_FOLDER_PATH)/CoinByZerodha";
			};
			name = Debug;
		};
		AA00000A0000000000000006 /* Release */ = {
			isa = XCBuildConfiguration;
			buildSettings = {
				BUNDLE_LOADER = "$(TEST_HOST)";
				CODE_SIGN_STYLE = Automatic;
				CURRENT_PROJECT_VERSION = 1;
				GENERATE_INFOPLIST_FILE = YES;
				IPHONEOS_DEPLOYMENT_TARGET = 18.0;
				MARKETING_VERSION = 1.0;
				PRODUCT_BUNDLE_IDENTIFIER = com.rodip.CoinByZerodhaTests;
				PRODUCT_NAME = "$(TARGET_NAME)";
				SWIFT_EMIT_LOC_STRINGS = NO;
				TARGETED_DEVICE_FAMILY = "1";
				TEST_HOST = "$(BUILT_PRODUCTS_DIR)/CoinByZerodha.app/$(BUNDLE_EXECUTABLE_FOLDER_PATH)/CoinByZerodha";
			};
			name = Release;
		};
/* End XCBuildConfiguration section */

/* Begin XCConfigurationList section */
		AA0000090000000000000001 /* Build configuration list for PBXProject "CoinByZerodha" */ = {
			isa = XCConfigurationList;
			buildConfigurations = (
				AA00000A0000000000000001 /* Debug */,
				AA00000A0000000000000002 /* Release */,
			);
			defaultConfigurationIsVisible = 0;
			defaultConfigurationName = Release;
		};
		AA0000090000000000000002 /* Build configuration list for PBXNativeTarget "CoinByZerodha" */ = {
			isa = XCConfigurationList;
			buildConfigurations = (
				AA00000A0000000000000003 /* Debug */,
				AA00000A0000000000000004 /* Release */,
			);
			defaultConfigurationIsVisible = 0;
			defaultConfigurationName = Release;
		};
		AA0000090000000000000003 /* Build configuration list for PBXNativeTarget "CoinByZerodhaTests" */ = {
			isa = XCConfigurationList;
			buildConfigurations = (
				AA00000A0000000000000005 /* Debug */,
				AA00000A0000000000000006 /* Release */,
			);
			defaultConfigurationIsVisible = 0;
			defaultConfigurationName = Release;
		};
/* End XCConfigurationList section */
	};
	rootObject = AA0000010000000000000001 /* Project object */;
}
`;

fs.writeFileSync(path.join(appRoot, 'CoinByZerodha.xcodeproj', 'project.pbxproj'), pbxproj);

// Also write shared xcscheme so `xcodebuild -scheme CoinByZerodha` works immediately from CLI
const schemeDir = path.join(appRoot, 'CoinByZerodha.xcodeproj', 'xcshareddata', 'xcschemes');
fs.mkdirSync(schemeDir, { recursive: true });
const schemeXML = `<?xml version="1.0" encoding="UTF-8"?>
<Scheme LastUpgradeVersion = "1600" version = "1.7">
   <BuildAction parallelizeBuildables = "YES" buildImplicitDependencies = "YES">
      <BuildActionEntries>
         <BuildActionEntry buildForTesting = "YES" buildForRunning = "YES" buildForProfiling = "YES" buildForArchiving = "YES" buildForAnalyzing = "YES">
            <BuildableReference BuildableIdentifier = "primary" BlueprintIdentifier = "AA0000050000000000000001" BuildableName = "CoinByZerodha.app" BlueprintName = "CoinByZerodha" ReferencedContainer = "container:CoinByZerodha.xcodeproj">
            </BuildableReference>
         </BuildActionEntry>
      </BuildActionEntries>
   </BuildAction>
   <TestAction buildConfiguration = "Debug" selectedDebuggerIdentifier = "Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier = "Xcode.DebuggerFoundation.Launcher.LLDB" shouldUseLaunchSchemeArgsEnv = "YES">
      <Testables>
         <TestableReference skipped = "NO">
            <BuildableReference BuildableIdentifier = "primary" BlueprintIdentifier = "AA0000050000000000000002" BuildableName = "CoinByZerodhaTests.xctest" BlueprintName = "CoinByZerodhaTests" ReferencedContainer = "container:CoinByZerodha.xcodeproj">
            </BuildableReference>
         </TestableReference>
      </Testables>
   </TestAction>
   <LaunchAction buildConfiguration = "Debug" selectedDebuggerIdentifier = "Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier = "Xcode.DebuggerFoundation.Launcher.LLDB" launchStyle = "0" useCustomWorkingDirectory = "NO" ignoresPersistentStateOnLaunch = "NO" debugDocumentVersioning = "YES" debugServiceExtension = "internal" allowLocationSimulation = "YES">
      <BuildableProductRunnable runnableDebuggingMode = "0">
         <BuildableReference BuildableIdentifier = "primary" BlueprintIdentifier = "AA0000050000000000000001" BuildableName = "CoinByZerodha.app" BlueprintName = "CoinByZerodha" ReferencedContainer = "container:CoinByZerodha.xcodeproj">
         </BuildableReference>
      </BuildableProductRunnable>
   </LaunchAction>
</Scheme>
`;
fs.writeFileSync(path.join(schemeDir, 'CoinByZerodha.xcscheme'), schemeXML);

console.log(`Scaffolded CoinByZerodha.xcodeproj with ${Object.keys(colorTokens).length} color tokens and ${copiedCount} vector 3D illustrations.`);
