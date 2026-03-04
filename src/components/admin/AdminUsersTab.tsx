import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { GraduationCap, Building2, Star, Calendar } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import ExportDropdown from "./ExportDropdown";
import { 
  exportUsersToPDF, 
  exportToExcel, 
  prepareUsersForExcel,
  userExportColumns 
} from "@/utils/exportUtils";
interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  points: number;
  level: number;
  city: string | null;
  avatar_url: string | null;
  created_at: string;
}

interface AdminUsersTabProps {
  profiles: Profile[];
}

export default function AdminUsersTab({ profiles }: AdminUsersTabProps) {
  const { language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  const filteredProfiles = profiles.filter(profile => {
    const matchesSearch = 
      profile.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.city?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || profile.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role: string) => {
    if (role === 'student') {
      return (
        <Badge variant="secondary" className="flex items-center gap-1">
          <GraduationCap className="w-3 h-3" />
          {language === 'ar' ? 'طالب' : 'Student'}
        </Badge>
      );
    }
    return (
      <Badge variant="default" className="flex items-center gap-1">
        <Building2 className="w-3 h-3" />
        {language === 'ar' ? 'مؤسسة' : 'Organization'}
      </Badge>
    );
  };

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            {language === 'ar' ? 'المستخدمون' : 'Users'}
            <Badge variant="secondary">{profiles.length}</Badge>
          </CardTitle>
          <div className="flex gap-2 w-full sm:w-auto flex-wrap">
            <Input
              placeholder={language === 'ar' ? 'ابحث...' : 'Search...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-48"
            />
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === 'ar' ? 'الكل' : 'All'}</SelectItem>
                <SelectItem value="student">{language === 'ar' ? 'طلاب' : 'Students'}</SelectItem>
                <SelectItem value="organization">{language === 'ar' ? 'مؤسسات' : 'Organizations'}</SelectItem>
              </SelectContent>
            </Select>
            <ExportDropdown
              columns={userExportColumns}
              tabKey="users"
              previewData={filteredProfiles}
              onExportPDF={(cols) => exportUsersToPDF(filteredProfiles, language, {
                totalUsers: profiles.length,
                totalStudents: profiles.filter(p => p.role === 'student').length,
                totalOrganizations: profiles.filter(p => p.role === 'organization').length
              })}
              onExportExcel={(cols) => exportToExcel(
                prepareUsersForExcel(filteredProfiles, language, cols),
                language === 'ar' ? 'تقرير-المستخدمين' : 'users-report',
                language === 'ar' ? 'المستخدمون' : 'Users'
              )}
              disabled={filteredProfiles.length === 0}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'ar' ? 'المستخدم' : 'User'}</TableHead>
                <TableHead>{language === 'ar' ? 'البريد' : 'Email'}</TableHead>
                <TableHead>{language === 'ar' ? 'الدور' : 'Role'}</TableHead>
                <TableHead>{language === 'ar' ? 'المدينة' : 'City'}</TableHead>
                <TableHead>{language === 'ar' ? 'النقاط' : 'Points'}</TableHead>
                <TableHead>{language === 'ar' ? 'المستوى' : 'Level'}</TableHead>
                <TableHead>{language === 'ar' ? 'تاريخ التسجيل' : 'Joined'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProfiles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {language === 'ar' ? 'لا يوجد مستخدمون' : 'No users found'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredProfiles.map((profile) => (
                  <TableRow key={profile.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={profile.avatar_url || undefined} />
                          <AvatarFallback className="text-xs">
                            {getInitials(profile.full_name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{profile.full_name || '-'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {profile.email || '-'}
                    </TableCell>
                    <TableCell>{getRoleBadge(profile.role)}</TableCell>
                    <TableCell>{profile.city || '-'}</TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500" />
                        {profile.points || 0}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">Lv.{profile.level || 1}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(profile.created_at).toLocaleDateString(
                          language === 'ar' ? 'ar-DZ' : 'en-US'
                        )}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
