
-- Allow admins to insert notifications (update policy to also allow system triggers)
-- Allow the trigger to insert notifications by using SECURITY DEFINER function
-- The notify_on_status_change function already uses SECURITY DEFINER so notifications work

-- Add policy so admins can also read profiles (already added but ensure no conflict)
-- Ensure citizens can also view complaints for map view
CREATE POLICY "Citizens can view all complaints for map" ON public.complaints
  FOR SELECT USING (true);
