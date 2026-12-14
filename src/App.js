import React, { useEffect, useState, useRef } from "react";
import "./styles.less";
import { message } from "antd";
import FileSearch from "./components/FileSearch";
import FileList from "./components/FileList";
import LeftMenuBtn from "./components/LeftMenuBtn";
import MarkDown from "./components/MarkDown/index";
import { generateUUID, sleepSync, throttle } from "./utils/util";
import fileHelper from "./utils/fileHelper";
import CONSTANT from "./constant";

const path = window.require("path");

const mockData = [
    {
        id: "1",
        title: "first post",
        content: "should be aware of this",
        createTime: 1677004129000,
    },
    {
        id: "2",
        title: "second post",
        content: "## this is second post",
        createTime: 1677004129000,
    },
    {
        id: "3",
        title: "wow~syukinmei",
        content: "## syukinmei",
        createTime: 1677004129000,
    },
];

// const Store = window.require("electron-store");
// const fileStore = new Store({ name: "cloud-doc-files-data" });

function App() {
    const dragControllerDiv = function () {
        console.log("dragControllerDiv方法挂载");
        const resize = document.getElementsByClassName("resize")[0];
        const left = document.getElementsByClassName("left-menu")[0];
        // 给拖动块添加事件
        // 鼠标点击 - 记录各种坐标
        resize.onmousedown = function (e) {
            resize.style.background = "#818181"; // 颜色改变提醒
            const startX = e.clientX; // 记录起始坐标
            const leftLeft = left.offsetWidth;
            // 鼠标拖动 - 计算活动距离
            document.onmousemove = function (e) {
                const endX = e.clientX; // 实时记录当前位置
                // endX - startX = 拖动距离。自身宽度 + 拖动距离 = 左侧域最终宽度
                let finalWidth;

                finalWidth = leftLeft + (endX - startX);

                if (finalWidth < 200) finalWidth = 200; // 设置最小宽度

                if (finalWidth > 400) finalWidth = 400; // 设置最大宽度
                left.style.width = finalWidth + "px";
            };

            // 鼠标松开 - 删除事件
            document.onmouseup = function (e) {
                resize.style.background = "#d6d6d6";
                document.onmousemove = null;
                document.onmouseup = null;
                resize.releaseCapture && resize.releaseCapture(); //当你不在需要继续获得鼠标消息就要应该调用ReleaseCapture()释放掉
            };
            resize.setCapture && resize.setCapture(); //该函数在属于当前线程的指定窗口里设置鼠标捕获
        };
    };

    const [files, setFiles] = useState(mockData); // 右侧文件列表
    const [activeFileId, setActiveFileId] = useState(""); // 选中文件id
    const [searchFiles, setSearchFiles] = useState(null); // 搜索列表，搜索内容时值为array展示searchFiles，不搜索值为null

    const markDownRef = useRef(null);

    useEffect(() => {
        dragControllerDiv();
    }, []);

    const fileSearch = (value) => {
        // 如果没有value表示关闭搜索，赋值为null
        if (!value) {
            setSearchFiles(null);
            return;
        }

        const searchRes = files.filter((item) => item.title.includes(value));
        setSearchFiles(searchRes);
    };

    const saveFileContent = async (file) => {
        if (!file || !markDownRef.current) return;

        const content = markDownRef.current.getMarkDownDoc();

        if (typeof content !== "string") return;

        await fileHelper.writeFile(
            path.join(CONSTANT.SAVED_LOCATION, `${file.title}.md`),
            content
        );

        setFiles((currentFiles) =>
            currentFiles.map((item) =>
                item.id === file.id ? { ...item, content } : item
            )
        );
    };

    // 点击右侧文件
    const fileClick = async (id) => {
        if (id === activeFileId) return;

        const prevActiveFile = files.find((item) => item.id === activeFileId);
        console.log({ id, prevActiveFile });

        try {
            await saveFileContent(prevActiveFile);
            setActiveFileId(id);
        } catch (error) {
            console.error("当前文档保存失败", error);
            message.error("当前文档保存失败");
        }
    };

    // 删除文件
    const fileDelete = async (id) => {
        const fileItem = files.find((item) => item.id === id);
        if (!fileItem) return;

        const filePath = path.join(
            CONSTANT.SAVED_LOCATION,
            `${fileItem.title}.md`
        );

        try {
            await fileHelper.deleteFile(filePath);
        } catch (error) {
            // 文件可能只存在于当前内存列表中，文件不存在时仍然可以清理列表。
            if (error.code !== "ENOENT") {
                console.error("文件删除失败", error);
                message.error("文件删除失败");
                return;
            }
        }

        const newFiles = files.filter((item) => item.id !== id);
        setFiles(newFiles);

        // 当前展示文档被删除时，清空展示内容
        if (activeFileId === id) {
            setActiveFileId("");
        }

        message.success("删除成功");
    };

    // 更新文档名称
    const updateFileName = async (id, newTitle) => {
        const fileItem = files.find((item) => item.id === id);
        fileHelper.renameFile(
            path.join(CONSTANT.SAVED_LOCATION),
            `${fileItem.title}.md`,
            `${newTitle}.md`
        );

        const newFiles = files.map((item) => ({
            ...item,
            title: item.id === id ? newTitle : item.title,
        }));
        setFiles(newFiles);
    };

    const curOpenFile = () => {
        return files.find((item) => item.id === activeFileId);
    };

    // 添加新文件
    const createNewFile = useRef(
        throttle(async () => {
            const id = generateUUID();
            const newFile = {
                id,
                title: "新增title",
                content: "新增content",
                createTime: new Date().getTime(),
            };
            await fileHelper.writeFile(
                path.join(CONSTANT.SAVED_LOCATION, `${newFile.title}.md`),
                newFile.content
            );
            setFiles((pre) => [...pre, newFile]);
            setActiveFileId(newFile.id);
            // 展示新增的 file。
            await sleepSync(1); // 异步状态更新，调用后不会立刻更新 DOM，需要等待渲染完成，简单点强制等待一秒
            const el = document.getElementById(`fileItemId-${newFile.id}`);
            el && el.scrollIntoView({ block: "start", behavior: "smooth" });
        }, 1000)
    );

    return (
        <div className="app-container vh100 flex">
            <div className="left-menu fd--c pa-little">
                <FileSearch
                    title="hello! cloud-doc"
                    onFileSearch={fileSearch}
                />
                <FileList
                    files={searchFiles || files}
                    onFileClick={fileClick}
                    onFileDelete={fileDelete}
                    onSaveEdit={updateFileName}
                />
                <LeftMenuBtn
                    onNewFile={() => createNewFile.current()}
                    onImportFile={() => console.log("onImportFile")}
                />
            </div>
            <div className="resize fxy--center" title="收缩侧边栏">
                ⋮
            </div>
            <div className="right-main">
                {curOpenFile() ? (
                    <MarkDown ref={markDownRef} file={curOpenFile()} />
                ) : (
                    <div className="start-page">请选择或新建 Markdown 文档</div>
                )}
            </div>
        </div>
    );
}

export default App;
