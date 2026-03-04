-- Create notifications table
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'info',
    is_read BOOLEAN NOT NULL DEFAULT false,
    link TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications"
ON public.notifications
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications"
ON public.notifications
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- System can insert notifications (via service role or triggers)
CREATE POLICY "System can insert notifications"
ON public.notifications
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Create function to send notification on booking status change
CREATE OR REPLACE FUNCTION public.notify_booking_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO public.notifications (user_id, title, message, type, link)
        SELECT 
            p.user_id,
            CASE NEW.status
                WHEN 'confirmed' THEN 'تم قبول طلبك'
                WHEN 'rejected' THEN 'تم رفض طلبك'
                WHEN 'completed' THEN 'تم إكمال التربص'
                ELSE 'تحديث حالة الطلب'
            END,
            CASE NEW.status
                WHEN 'confirmed' THEN 'تهانينا! تم قبول طلب التربص الخاص بك'
                WHEN 'rejected' THEN 'للأسف، لم يتم قبول طلبك هذه المرة'
                WHEN 'completed' THEN 'تهانينا على إكمال فترة التربص بنجاح!'
                ELSE 'تم تحديث حالة طلب التربص الخاص بك'
            END,
            CASE NEW.status
                WHEN 'confirmed' THEN 'success'
                WHEN 'rejected' THEN 'error'
                WHEN 'completed' THEN 'success'
                ELSE 'info'
            END,
            '/dashboard'
        FROM public.profiles p
        WHERE p.id = NEW.user_id;
    END IF;
    RETURN NEW;
END;
$$;

-- Create trigger for booking status changes
CREATE TRIGGER on_booking_status_change
AFTER UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.notify_booking_status_change();

-- Create function to notify on new course enrollment
CREATE OR REPLACE FUNCTION public.notify_course_enrollment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.notifications (user_id, title, message, type, link)
    VALUES (
        NEW.user_id::uuid,
        'تم التسجيل في دورة جديدة',
        'تم تسجيلك بنجاح في دورة: ' || NEW.course_title,
        'success',
        '/my-courses'
    );
    RETURN NEW;
END;
$$;

-- Create trigger for course enrollment
CREATE TRIGGER on_course_enrollment
AFTER INSERT ON public.course_enrollments
FOR EACH ROW
EXECUTE FUNCTION public.notify_course_enrollment();