"use client";

/**
 * @file Design-system category registry for charts: bar, pie, composed, card and series report charts
 *
 */

import {
  AreaChart as AreaIcon,
  BarChart3,
  ChartPie,
  LayoutPanelTop,
  LineChart as LineIcon,
} from "lucide-react";

import type { DsCategory } from "../types";

import { ComposedChartDemo } from "./composed-charts";
import {
  SalesReportAreaDemo,
  SalesReportAreaKindDemo,
  SalesReportBarKindDemo,
  SalesReportBarsDemo,
  SalesReportLinesDemo,
} from "./sales-report-charts";
import { BarChartDemo, VerticalBarsDemo } from "./bar-charts";
import { PieChartDemo } from "./pie-charts";
import { ChartCardDemo } from "./chart-cards";
import { ChartsComposite } from "./charts-composite";

export const chartsCategory: DsCategory = {
  slug: "charts",
  navKey: "dsCharts",
  description: "dsCharts.description",
  icon: BarChart3,
  Composite: ChartsComposite,
  compositeDescription: "dsCharts.compositeDescription",
  components: [
    {
      slug: "composed-chart",
      name: "ComposedChart + ChartFrame",
      title: "dsCharts.components.composedChart.title",
      description: "dsCharts.components.composedChart.description",
      icon: BarChart3,
      variants: [
        {
          title: "dsCharts.components.composedChart.variants.barLine.title",
          description: "dsCharts.components.composedChart.variants.barLine.description",
          Demo: ComposedChartDemo,
          full: true,
        },
      ],
    },
    {
      slug: "series-report-chart",
      name: "SeriesReportChart",
      title: "dsCharts.components.seriesReportChart.title",
      description: "dsCharts.components.seriesReportChart.description",
      icon: LineIcon,
      variants: [
        {
          title: "dsCharts.components.seriesReportChart.variants.line.title",
          description: "dsCharts.components.seriesReportChart.variants.line.description",
          Demo: SalesReportLinesDemo,
          full: true,
        },
        {
          title: "dsCharts.components.seriesReportChart.variants.area.title",
          description: "dsCharts.components.seriesReportChart.variants.area.description",
          Demo: SalesReportAreaKindDemo,
          full: true,
        },
        {
          title: "dsCharts.components.seriesReportChart.variants.bar.title",
          description: "dsCharts.components.seriesReportChart.variants.bar.description",
          Demo: SalesReportBarKindDemo,
          full: true,
        },
      ],
    },
    {
      slug: "area-chart",
      name: "AreaChart",
      title: "dsCharts.components.areaChart.title",
      description: "dsCharts.components.areaChart.description",
      icon: AreaIcon,
      variants: [
        {
          title: "dsCharts.components.areaChart.variants.gradient.title",
          description: "dsCharts.components.areaChart.variants.gradient.description",
          Demo: SalesReportAreaDemo,
          full: true,
        },
        {
          title: "dsCharts.components.areaChart.variants.step.title",
          description: "dsCharts.components.areaChart.variants.step.description",
          Demo: SalesReportBarsDemo,
          full: true,
        },
      ],
    },
    {
      slug: "bar-chart",
      name: "BarChart",
      title: "dsCharts.components.barChart.title",
      description: "dsCharts.components.barChart.description",
      icon: LineIcon,
      variants: [
        {
          title: "dsCharts.components.barChart.variants.horizontal.title",
          description: "dsCharts.components.barChart.variants.horizontal.description",
          Demo: BarChartDemo,
          full: true,
        },
        {
          title: "dsCharts.components.barChart.variants.vertical.title",
          description: "dsCharts.components.barChart.variants.vertical.description",
          Demo: VerticalBarsDemo,
          full: true,
        },
      ],
    },
    {
      slug: "pie-chart",
      name: "PieChart",
      title: "dsCharts.components.pieChart.title",
      description: "dsCharts.components.pieChart.description",
      icon: ChartPie,
      variants: [
        {
          title: "dsCharts.components.pieChart.variants.donutLegend.title",
          description: "dsCharts.components.pieChart.variants.donutLegend.description",
          Demo: PieChartDemo,
          full: true,
        },
      ],
    },
    {
      slug: "chart-card",
      name: "ChartCard",
      title: "dsCharts.components.chartCard.title",
      description: "dsCharts.components.chartCard.description",
      icon: LayoutPanelTop,
      variants: [
        {
          title: "dsCharts.components.chartCard.variants.official.title",
          description: "dsCharts.components.chartCard.variants.official.description",
          Demo: ChartCardDemo,
          full: true,
        },
      ],
    },
  ],
};
