-- 产品信息表（原 external/data/product.json 迁移至数据库）
create table if not exists jetbrains.product (
    product_id   char(32)     not null default replace((gen_random_uuid())::text, '-'::text, ''::text),
    name         varchar(200) not null,
    product_code varchar(100),
    link         varchar(500),
    description  text,
    icon         varchar(500),
    sort_order   integer      not null default 0,
    create_time  timestamp    not null default current_timestamp,
    constraint product_pkey primary key (product_id)
);

comment on table jetbrains.product is '产品信息';
comment on column jetbrains.product.product_id is '主键ID';
comment on column jetbrains.product.name is '产品显示名称';
comment on column jetbrains.product.product_code is '产品代码（多个代码用逗号分隔，为空时代表通用）';
comment on column jetbrains.product.link is '产品链接';
comment on column jetbrains.product.description is '产品描述';
comment on column jetbrains.product.icon is '产品图标';
comment on column jetbrains.product.sort_order is '展示排序（升序）';
comment on column jetbrains.product.create_time is '创建时间';

-- 产品更新时间记录表
create table if not exists jetbrains.product_update_time (
    id          char(32)    not null default replace((gen_random_uuid())::text, '-'::text, ''::text),
    old_num     integer,
    add_num     integer,
    new_num     integer,
    update_time varchar(19),
    create_time timestamp   not null default current_timestamp,
    constraint product_update_time_pkey primary key (id)
);

comment on table jetbrains.product_update_time is '产品更新时间记录';
comment on column jetbrains.product_update_time.old_num is '原有数量';
comment on column jetbrains.product_update_time.add_num is '新增数量';
comment on column jetbrains.product_update_time.new_num is '最新数量';
comment on column jetbrains.product_update_time.update_time is '更新时间(yyyy-MM-dd HH:mm:ss)';
comment on column jetbrains.product_update_time.create_time is '创建时间';

-- 初始化产品数据（仅当表为空时插入）
insert into jetbrains.product(name, product_code, link, description, icon, sort_order)
select v.name, v.product_code, v.link, v.description, v.icon, v.sort_order
from (values
    ('All Jetbrains''s Product Or Plugin', '', 'https://www.jetbrains.com/all', '通用激活码,可用于激活所有的产品和插件', 'https://resources.jetbrains.com/storage/logos/web/toolbox/toolbox.svg', 1),
    ('IntelliJ IDEA', 'II', 'https://www.jetbrains.com/idea', 'The IDE for pro Java and Kotlin development', 'https://resources.jetbrains.com/storage/logos/web/intellij-idea/intellij-idea.svg', 2),
    ('DataGrip', 'DB', 'https://www.jetbrains.com/datagrip', 'The IDE for databases and SQL', 'https://resources.jetbrains.com/storage/logos/web/datagrip/datagrip.svg', 3),
    ('PyCharm', 'PC', 'https://www.jetbrains.com/pycharm', 'The Only Python IDE you need', 'https://resources.jetbrains.com/storage/logos/web/pycharm/pycharm.svg', 4),
    ('PhpStorm', 'PS', 'https://www.jetbrains.com/phpstorm', 'A smart IDE for PHP and Web', 'https://resources.jetbrains.com/storage/logos/web/phpstorm/phpstorm.svg', 5),
    ('WebStorm', 'WS', 'https://www.jetbrains.com/webstorm', 'A JavaScript and TypeScript IDE', 'https://resources.jetbrains.com/storage/logos/web/webstorm/webstorm.svg', 6),
    ('AppCode', 'AC', 'https://www.jetbrains.com/objc', 'A smart IDE for iOS and macOS', 'https://resources.jetbrains.com/storage/logos/web/appcode/appcode.svg', 7),
    ('CLion', 'CL', 'https://www.jetbrains.com/clion', 'A cross-platform C and C++ IDE', 'https://resources.jetbrains.com/storage/logos/web/clion/clion.svg', 8),
    ('DataSpell', 'DS', 'https://www.jetbrains.com/dataspell', 'The IDE for data analysis', 'https://resources.jetbrains.com/storage/logos/web/dataspell/dataspell.svg', 9),
    ('GoLand', 'GO', 'https://www.jetbrains.com/go', 'An IDE for Go and Web', 'https://resources.jetbrains.com/storage/logos/web/goland/goland.svg', 10),
    ('Rider', 'RD', 'https://www.jetbrains.com/rider', 'All-in-one IDE for .NET and game development', 'https://resources.jetbrains.com/storage/logos/web/rider/rider.svg', 11),
    ('RubyMine', 'RM', 'https://www.jetbrains.com/ruby', 'A Ruby and Rails IDE', 'https://resources.jetbrains.com/storage/logos/web/rubymine/rubymine.svg', 12),
    ('RustRover', 'RR', 'https://www.jetbrains.com/rust', 'A powerful IDE for Rust', 'https://resources.jetbrains.com/storage/logos/web/rustrover/rustrover.svg', 13)
) as v(name, product_code, link, description, icon, sort_order)
where not exists (select 1 from jetbrains.product);

-- 初始化产品更新时间记录（仅当表为空时插入）
insert into jetbrains.product_update_time(old_num, add_num, new_num, update_time)
select v.old_num, v.add_num, v.new_num, v.update_time
from (values
    (0, 24, 24, '2026-06-05 12:00:01')
) as v(old_num, add_num, new_num, update_time)
where not exists (select 1 from jetbrains.product_update_time);
