-- CDAS — Row Level Security Policies

-- ============================================
-- users
-- ============================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_select_authenticated" ON public.users
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "users_insert_sys_admin" ON public.users
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'sys_admin')
  );

CREATE POLICY "users_update_sys_admin" ON public.users
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'sys_admin')
  );

CREATE POLICY "users_delete_sys_admin" ON public.users
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'sys_admin')
  );

-- ============================================
-- shops
-- ============================================
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "shops_select_authenticated" ON public.shops
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "shops_insert_admin" ON public.shops
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('sys_admin','dept_admin','ppm_admin'))
  );

CREATE POLICY "shops_update_admin" ON public.shops
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('sys_admin','dept_admin','ppm_admin'))
  );

CREATE POLICY "shops_delete_sys_admin" ON public.shops
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'sys_admin')
  );

-- ============================================
-- equipment
-- ============================================
ALTER TABLE public.equipment ENABLE ROW LEVEL SECURITY;

CREATE POLICY "equipment_select_authenticated" ON public.equipment
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "equipment_insert_admin" ON public.equipment
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('sys_admin','dept_admin','ppm_admin'))
  );

CREATE POLICY "equipment_update_admin" ON public.equipment
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('sys_admin','dept_admin','ppm_admin'))
  );

CREATE POLICY "equipment_delete_sys_admin" ON public.equipment
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'sys_admin')
  );

-- ============================================
-- sub_equipment
-- ============================================
ALTER TABLE public.sub_equipment ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sub_equipment_select_authenticated" ON public.sub_equipment
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "sub_equipment_insert_admin" ON public.sub_equipment
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('sys_admin','dept_admin','ppm_admin'))
  );

CREATE POLICY "sub_equipment_update_admin" ON public.sub_equipment
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('sys_admin','dept_admin','ppm_admin'))
  );

CREATE POLICY "sub_equipment_delete_sys_admin" ON public.sub_equipment
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'sys_admin')
  );

-- ============================================
-- delay_data
-- ============================================
ALTER TABLE public.delay_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "delay_data_select_authenticated" ON public.delay_data
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "delay_data_insert_authenticated" ON public.delay_data
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated' AND user_entered = auth.uid()
  );

CREATE POLICY "delay_data_update_own_or_admin" ON public.delay_data
  FOR UPDATE USING (
    user_entered = auth.uid()
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('sys_admin','dept_admin','ppm_admin'))
  );

CREATE POLICY "delay_data_delete_sys_admin" ON public.delay_data
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'sys_admin')
  );

-- Enable real-time for delay_data (for future live updates)
ALTER PUBLICATION supabase_realtime ADD TABLE public.delay_data;
