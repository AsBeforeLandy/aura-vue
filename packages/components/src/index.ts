import type { App, Plugin } from 'vue';
import { Button } from './button';
import { Input } from './input';
import { Form, FormItem } from './form';
import { Switch } from './switch';
import { Select } from './select';
import { Modal } from './modal';
import { Divider } from './divider';
import { Space } from './space';
import { Tag } from './tag';
import { Typography } from './typography';
import { Alert } from './alert';
import { Spin } from './spin';
import { Empty } from './empty';
import { Tooltip } from './tooltip';
import { Progress } from './progress';
import { Popover } from './popover';
import { Steps } from './steps';
import { Segmented } from './segmented';
import { Skeleton } from './skeleton';
import { Tabs } from './tabs';
import { Drawer } from './drawer';
import { Breadcrumb } from './breadcrumb';
import { Collapse, CollapseItem } from './collapse';
import { Tree } from './tree';
import { Upload } from './upload';
import { Checkbox, CheckboxGroup } from './checkbox';
import { Textarea } from './textarea';
import { Radio, RadioGroup } from './radio';
import { Pagination } from './pagination';
import { Avatar, AvatarGroup } from './avatar';
import { Badge, BadgeRibbon } from './badge';
import { Card, CardMeta, CardGrid } from './card';
import { Result } from './result';
import { Rate } from './rate';
import { Menu } from './menu';

// 注意：Message 是命令式 API（函数调用），不是组件，
// 不进 components 全量注册清单，仅通过下方 export * 对外提供。

export * from './button';
export * from './input';
export * from './form';
export * from './switch';
export * from './select';
export * from './modal';
export * from './drawer';
export * from './divider';
export * from './space';
export * from './tag';
export * from './typography';
export * from './alert';
export * from './spin';
export * from './empty';
export * from './tooltip';
export * from './progress';
export * from './popover';
export * from './steps';
export * from './segmented';
export * from './skeleton';
export * from './tabs';
export * from './breadcrumb';
export * from './collapse';
export * from './tree';
export * from './upload';
export * from './checkbox';
export * from './textarea';
export * from './radio';
export * from './pagination';
export * from './avatar';
export * from './badge';
export * from './card';
export * from './result';
export * from './rate';
export * from './menu';
export * from './message';
export * from './composables/use-controllable';

/** 组件清单，供全量注册与文档站枚举复用 */
export const components = {
  Button,
  Input,
  Form,
  FormItem,
  Switch,
  Select,
  Modal,
  Drawer,
  Divider,
  Space,
  Tag,
  Typography,
  Alert,
  Spin,
  Empty,
  Tooltip,
  Progress,
  Popover,
  Steps,
  Segmented,
  Skeleton,
  Tabs,
  Breadcrumb,
  Collapse,
  CollapseItem,
  Tree,
  Upload,
  Checkbox,
  CheckboxGroup,
  Textarea,
  Radio,
  RadioGroup,
  Pagination,
  Avatar,
  AvatarGroup,
  Badge,
  BadgeRibbon,
  Card,
  CardMeta,
  CardGrid,
  Result,
  Rate,
  Menu,
} as const;

/**
 * 全量注册插件：
 *   app.use(AuraComponents)
 *
 * 与 @aura-vue/business 的 AuraBusiness 保持同一套约定：
 * 具名导出 `xxxComponents` 清单 + 默认导出的 install 插件，
 * 让两个包对使用方呈现一致的消费方式。
 */
export const AuraComponents: Plugin = {
  install(app: App) {
    for (const [name, component] of Object.entries(components)) {
      app.component(name, component);
    }
  },
};

export default AuraComponents;
