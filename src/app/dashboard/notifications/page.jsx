import NotificationsList from "@/components/shared/NotificationsList";
export default function NotificationsPage() {
  return <div><h1 className="mb-4 text-2xl font-bold text-[#14532D]">Notifications</h1><NotificationsList basePath="/dashboard/requests" /></div>;
}
