"use client";

/**
 * @file Design-system composite for surfaces: a details card with tabs, separators and actions
 *
 */

import { Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/lib/i18n/use-translation";

export function SurfacesComposite() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="size-4 text-primary" />
            {t("dsSurfacesDemos.duplexVillaYasmine")}
          </CardTitle>
          <CardDescription>{t("dsSurfacesDemos.residentialRiyadhForSale")}</CardDescription>
          <CardAction>
            <Badge variant="success">{t("dsSurfacesDemos.active")}</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">{t("dsSurfacesDemos.overview")}</TabsTrigger>
              <TabsTrigger value="specs">{t("dsSurfacesDemos.specifications")}</TabsTrigger>
              <TabsTrigger value="docs">{t("dsSurfacesDemos.documents")}</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="pt-4 text-13 text-muted-foreground">
              {t("dsSurfacesDemos.villaDescription")}
            </TabsContent>
            <TabsContent value="specs" className="pt-4 text-13 text-muted-foreground">
              {t("dsSurfacesDemos.villaSpecs")}
            </TabsContent>
            <TabsContent value="docs" className="pt-4 text-13 text-muted-foreground">
              {t("dsSurfacesDemos.villaDocs")}
            </TabsContent>
          </Tabs>
          <Separator className="my-4" />
          <div className="flex items-center justify-between text-13">
            <span className="text-muted-foreground">{t("dsSurfacesDemos.askingPrice")}</span>
            <span className="font-bold text-primary">{t("dsSurfacesDemos.price185")}</span>
          </div>
        </CardContent>
        <CardFooter className="gap-2 border-t pt-4">
          <Button size="sm">{t("dsSurfacesDemos.viewDetails")}</Button>
          <Button size="sm" variant="outline">
            {t("dsSurfacesDemos.edit")}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
