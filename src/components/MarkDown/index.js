import React, {
    useState,
    useEffect,
    forwardRef,
    useImperativeHandle,
} from "react";
import { Button } from "antd";
import "vditor/dist/index.css";
import Vditor from "vditor";

const MarkDown = forwardRef(({ file }, ref) => {
    const [vd, setVd] = useState();

    useImperativeHandle(
        ref,
        () => ({
            // 父可以调用这个方法拿到state
            getMarkDownDoc: () => (vd ? vd.getValue() : undefined),
        }),
        [vd]
    );

    useEffect(() => {
        const vditor = new Vditor("contentEditor", {
            height: "100%",
            width: "100%",
            after: () => {
                vditor.setValue(
                    "### " +
                        file.title +
                        "\n欢迎使用，`Vditro`？？？？？？？？？？？"
                );
                setVd(() => vditor);
            },
            // 设置大纲
            outline: {
                enable: true,
                position: "right", // 局右
            },
            // 文本字数统计
            counter: {
                enable: true,
                type: "text",
            },
            preview: {
                hljs: {
                    lineNumber: true, // 是否启用行号
                    style: "monokai",
                },
            },
        });
    }, []);

    useEffect(() => {
        if (!vd) return;
        console.log('--vd--',vd)
        console.log('--file--',file)

        vd.setValue(typeof file.content === "string" ? file.content : "");
    }, [file, vd]);

    const getDoc = () => {
        if (!vd) return;
        const value = vd.getValue();
        console.log(value);
    };

    return (
        <div className="w100">
            <Button onClick={getDoc}>获取内容</Button>
            <div id="contentEditor"></div>
        </div>
    );
});

export default MarkDown;
