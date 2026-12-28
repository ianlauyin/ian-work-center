import {VersionChecker} from "ian-framework-fe";
import {Errored, onSettled} from "solid-js";
import {Shell} from "component/Shell";
import type {JSX} from "@solidjs/web";

export function App(props: {children?: JSX.Element}): JSX.Element {
    onSettled(() =>
        VersionChecker.init({
            onUpdated: () => {
                VersionChecker.reload();
            },
        })
    );
    return (
        <Errored
            fallback={(_error: () => unknown, reset: () => void): JSX.Element => (
                <div class="boot">
                    <p>Something went wrong.</p>
                    <button class="g-button" type="button" onClick={(): void => reset()}>
                        Retry
                    </button>
                </div>
            )}
        >
            <Shell>{props.children}</Shell>
        </Errored>
    );
}
