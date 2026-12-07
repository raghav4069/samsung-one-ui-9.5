\
import xml.etree.ElementTree as ET
from pathlib import Path

manifest_path = Path("android/app/src/main/AndroidManifest.xml")
if not manifest_path.exists():
    raise SystemExit(f"Android manifest not found: {manifest_path}")

ET.register_namespace("android", "http://schemas.android.com/apk/res/android")
ET.register_namespace("tools", "http://schemas.android.com/tools")
ANDROID = "{http://schemas.android.com/apk/res/android}"

tree = ET.parse(manifest_path)
root = tree.getroot()

# Request only permissions that have a clear purpose for a launcher/WebView shell.
permissions = [
    "android.permission.INTERNET",
    "android.permission.ACCESS_NETWORK_STATE",
    "android.permission.VIBRATE",
]
existing = {
    el.get(ANDROID + "name")
    for el in root.findall("uses-permission")
}
for permission in permissions:
    if permission not in existing:
        ET.SubElement(root, "uses-permission", {ANDROID + "name": permission})

# Make the app discoverable as a Home app. Android still requires the user
# to choose it in the system's Default home app settings/chooser.
application = root.find("application")
if application is None:
    raise SystemExit("No <application> element found")

main_activity = None
for activity in application.findall("activity"):
    name = activity.get(ANDROID + "name", "")
    if name.endswith(".MainActivity") or name == "MainActivity":
        main_activity = activity
        break
if main_activity is None:
    raise SystemExit("Capacitor MainActivity was not found")

home_filter_exists = False
for intent_filter in main_activity.findall("intent-filter"):
    actions = {x.get(ANDROID + "name") for x in intent_filter.findall("action")}
    categories = {x.get(ANDROID + "name") for x in intent_filter.findall("category")}
    if "android.intent.action.MAIN" in actions and "android.intent.category.HOME" in categories:
        home_filter_exists = True
        break

if not home_filter_exists:
    intent_filter = ET.SubElement(main_activity, "intent-filter")
    ET.SubElement(intent_filter, "action", {ANDROID + "name": "android.intent.action.MAIN"})
    ET.SubElement(intent_filter, "category", {ANDROID + "name": "android.intent.category.HOME"})
    ET.SubElement(intent_filter, "category", {ANDROID + "name": "android.intent.category.DEFAULT"})

# Expose launchable apps to the launcher without requesting broad QUERY_ALL_PACKAGES.
queries = root.find("queries")
if queries is None:
    queries = ET.Element("queries")
    root.insert(list(root).index(application), queries)
launcher_query_exists = False
for intent in queries.findall("intent"):
    actions = {x.get(ANDROID + "name") for x in intent.findall("action")}
    categories = {x.get(ANDROID + "name") for x in intent.findall("category")}
    if "android.intent.action.MAIN" in actions and "android.intent.category.LAUNCHER" in categories:
        launcher_query_exists = True
        break
if not launcher_query_exists:
    intent = ET.SubElement(queries, "intent")
    ET.SubElement(intent, "action", {ANDROID + "name": "android.intent.action.MAIN"})
    ET.SubElement(intent, "category", {ANDROID + "name": "android.intent.category.LAUNCHER"})

tree.write(manifest_path, encoding="utf-8", xml_declaration=True)
print("Configured app as a selectable Home app with minimal launcher permissions.")
