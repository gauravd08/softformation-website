// Each region of the atlas is an illustration, never a customer screenshot.
const subjects: [RegExp, number][] = [
  [/vehicle-location|fleet-management|automotive|logistics/, 6],
  [/department-platform|ai-agents|enterprise-ai/, 9],
  [/iot-development|gps-and-ble|industries$|cloud-devops/, 2],
  [/content-studio|ai-content|voice|hospitality/, 3],
  [/publishing|media|insights$|knowledge|portal/, 4],
  [/mobile|payments|commerce|web-development/, 5],
  [/real-estate|about|engagement|consulting|contact/, 7],
  [/digital-experiences|work\/tag/, 8],
  [/saas|custom-software|tenants|technology|technologies|development|work$/, 1],
];
export default function Print({ slug }: { slug: string }) {
  const i = subjects.find(([pattern]) => pattern.test(slug))?.[1] ?? 0;
  return (
    <span aria-hidden="true" className={"study tile" + i}>
      <span
        style={{
          backgroundPosition:
            i === 9
              ? "center"
              : (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
        }}
      />
    </span>
  );
}
