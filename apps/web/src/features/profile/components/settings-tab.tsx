import { useQueryClient } from "@tanstack/react-query";
import { TwoFaSetup } from "@/features/dashboard/components/organisms/two-fa-setup";
import { useMe } from "../hooks/use-me";

export const SettingsTab = () => {
    const { user } = useMe();
    const queryClient = useQueryClient();

    if (!user) return null;

    return (
        <div className="flex flex-col gap-6 pt-4">
            <h3 className="font-bold uppercase">Settings</h3>
            <TwoFaSetup
                isTwoFaEnabled={user.isTwoFaEnabled}
                onStatusChange={() => {
                    queryClient.invalidateQueries({ queryKey: ["get", "/auth/me"] });
                }}
            />
        </div>
    );
};
