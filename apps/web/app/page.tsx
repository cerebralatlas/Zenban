import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogIn, UserPlus, LayoutDashboard } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <LayoutDashboard className="h-6 w-6" />
              <h1 className="text-xl font-bold">Zenban</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/auth/login">
                <Button variant="ghost">登录</Button>
              </Link>
              <Link href="/auth/register">
                <Button>注册</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold tracking-tight mb-6">
            企业级看板管理系统
          </h2>
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            基于 NestJS 构建的现代化看板管理平台，支持多团队协作、细粒度权限控制和完整的任务管理工作流
          </p>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LayoutDashboard className="h-5 w-5" />
                  工作区管理
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  创建多个工作区，支持团队协作和项目分离管理
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LogIn className="h-5 w-5" />
                  权限控制
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  四层级权限继承机制，支持细粒度的访问控制
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  团队协作
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  邀请团队成员，分配任务，实时跟踪项目进度
                </CardDescription>
              </CardContent>
            </Card>
          </div>

          {/* CTA Buttons */}
          <div className="flex items-center justify-center gap-4">
            <Link href="/auth/register">
              <Button size="lg" className="text-base">
                <UserPlus className="mr-2 h-5 w-5" />
                立即开始
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline" size="lg" className="text-base">
                <LogIn className="mr-2 h-5 w-5" />
                已有账户？登录
              </Button>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-muted-foreground">
            <p>&copy; 2025 Zenban. 企业级看板管理系统.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
